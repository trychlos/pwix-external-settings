/*
 *	pwix:external-settings/src/server/js/external-settings.js
 *
 * Honors the APP_SETTINGS_PATH environment variable.
 */

import _ from 'lodash';
import fs from 'fs';

import { EnvSettings } from 'meteor/pwix:env-settings';
import { Tracker } from 'meteor/tracker';

const thisjs = 'pwix:external-settings/src/server/js/external-settings.js';
const debounceTimer = 100;

let original_settings;
let timer;
let watchers = [];

async function recompute(){
    _verbose( ExternalSettings.C.Verbose.RECOMPUTE, 'recompute()' );
    let promises = [];
    for( const path of watchers ){
        promises.push(
            new Promise(( resolve, reject ) => {
                fs.readFile( path, ( err, res ) => {
                    if( err ){
                        //console.error( thisjs, path, err );
                        reject( err );
                    } else {
                        const json = JSON.parse( res );
                        //console.debug( thisjs, path, json );
                        resolve( json );
                    }})
            }));
    }
    Promise.allSettled( promises ).then(( res ) => {
        let settings = _.cloneDeep( original_settings );
        res.forEach(( data ) => {
            //console.debug( thisjs, 'json', data );
            _.merge( settings, data.value );
        });
        //console.debug( thisjs, 'before override', Meteor.settings );
        Meteor.settings = _.cloneDeep( settings );
        //console.debug( thisjs, 'after override', Meteor.settings );
    });
}

// the watcher function triggered on each file change
async function watcher( eventType, filename ){
    _verbose( ExternalSettings.C.Verbose.WATCH, 'watcher()', 'eventType',eventType, 'filename', filename );
    //console.debug( 'watcher()', eventType, filename );
    clearTimeout( timer );
    timer = setTimeout(() => { recompute(); }, debounceTimer );
}

function parseExternalSettings(){
    _verbose( ExternalSettings.C.Verbose.FUNCTIONS, 'parseExternalSettings()' );
    const name = ExternalSettings.configure().environmentVariableName;
    const separator = ExternalSettings.configure().pathSeparator;
    if( name && process.env[name] ){
        // the APP_SETTINGS_PATH environment variable is expected to be a list of absolute paths
        const paths = process.env[name].split( separator );
        //console.debug( thisjs, 'paths', paths );
        for( const path of paths ){
            if( path.substring( 0, 1 ) === '/' ){
                watchers.push( path );
                fs.watch( path, watcher );
            } else {
                console.log( `${thisjs}, path='${path}' should be absolute, but isn't` );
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
