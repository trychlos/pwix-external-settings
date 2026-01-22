// Import Tinytest from the tinytest Meteor package.
import { Tinytest } from "meteor/tinytest";

// Import and rename a variable exported by external-settings.js.
import { name as packageName } from "meteor/pwix:external-settings";

// Write your tests here!
// Here is an example.
Tinytest.add( 'external-settings - example', function( test ){
    test.equal( packageName, 'external-settings' );
});
