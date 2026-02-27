/*
 *	pwix:external-settings/src/server/js/external-settings.js
 *
 * Honors the APP_SETTINGS_PATH environment variable.
 */

import _ from 'lodash';
import fs from 'fs';

import { EnvSettings } from 'meteor/pwix:env-settings';
import { Logger } from 'meteor/pwix:logger';
import { Tracker } from 'meteor/tracker';

const logger = Logger.get();

const thisjs = 'pwix:external-settings/src/server/js/external-settings.js';
const debounceTimer = 100;

let original_settings;
let timer;
let watchers = [];

async function recompute(){
    logger.verbose({ verbosity: ExternalSettings.configure().verbosity, against: ExternalSettings.C.Verbose.RECOMPUTE }, 'recompute()' );
    let promises = [];
    for( const path of watchers ){
        promises.push(
            new Promise(( resolve, reject ) => {
                fs.readFile( path, ( err, res ) => {
                    if( err ){
                        reject( err );
                    } else {
                        const json = JSON.parse( res );
                        resolve( json );
                    }})
            }));
    }
    Promise.allSettled( promises ).then(( res ) => {
        let settings = _.cloneDeep( original_settings );
        res.forEach(( data ) => {
            _.merge( settings, data.value );
        });
        Meteor.settings = _.cloneDeep( settings );
    });
}

// the watcher function triggered on each file change
async function watcher( eventType, filename ){
    logger.verbose({ verbosity: ExternalSettings.configure().verbosity, against: ExternalSettings.C.Verbose.WATCH }, 'watcher()', eventType, filename );
    clearTimeout( timer );
    timer = setTimeout(() => { recompute(); }, debounceTimer );
}

function parseExternalSettings(){
    logger.verbose({ verbosity: ExternalSettings.configure().verbosity, against: ExternalSettings.C.Verbose.FUNCTIONS }, 'parseExternalSettings()' );
    const name = ExternalSettings.configure().environmentVariableName;
    const separator = ExternalSettings.configure().pathSeparator;
    if( name && process.env[name] ){
        // the APP_SETTINGS_PATH environment variable is expected to be a list of absolute paths
        const paths = process.env[name].split( separator );
        for( const path of paths ){
            if( path.substring( 0, 1 ) === '/' ){
                watchers.push( path );
                fs.watch( path, watcher );
            } else {
                logger.warn( `parseExternalSettings() path='${path}' should be absolute, but isn't` );
            }
        }
        // and compute all the first time
        recompute();
    }
}

//
// MAIN CODE
//

Tracker.autorun(() => {
    if( EnvSettings.ready()){
        original_settings = _.cloneDeep( Meteor.settings );
        parseExternalSettings();
    }
});
