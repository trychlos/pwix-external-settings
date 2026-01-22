/*
 * pwix:external-settings/src/common/js/trace.js
 */

_verbose = function( level ){
    if( ExternalSettings.configure().verbosity & level ){
        let args = [ ...arguments ];
        args.shift();
        console.debug( 'pwix:external-settings', ...args );
    }
};

_trace = function(){
    _verbose( ExternalSettings.C.Verbose.FUNCTIONS, ...arguments );
};
