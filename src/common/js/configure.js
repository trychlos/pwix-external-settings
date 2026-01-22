/*
 * pwix:external-settings/src/common/js/configure.js
 */

import _ from 'lodash';

import { ReactiveVar } from 'meteor/reactive-var';

let _conf = {};
ExternalSettings._conf = new ReactiveVar( _conf );

ExternalSettings._defaults = {
    environmentVariableName: 'APP_SETTINGS_PATH',
    pathSeparator: ':',
    verbosity: ExternalSettings.C.Verbose.CONFIGURE
};

/**
 * @summary Get/set the package configuration
 *  Should be called *in same terms* both by the client and the server.
 * @param {Object} o configuration options
 * @returns {Object} the package configuration
 */
ExternalSettings.configure = function( o ){
    if( o && _.isObject( o )){
        _conf = _.merge( ExternalSettings._defaults, _conf, o );
        ExternalSettings._conf.set( _conf );
        // be verbose if asked for
        _verbose( ExternalSettings.C.Verbose.CONFIGURE, 'configure() with', o );
    }
    // also acts as a getter
    return ExternalSettings._conf.get();
}

_conf = _.merge( {}, ExternalSettings._defaults );
ExternalSettings._conf.set( _conf );
