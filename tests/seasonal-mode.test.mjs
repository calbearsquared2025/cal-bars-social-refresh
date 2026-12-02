import test from 'node:test';
import assert from 'node:assert/strict';
import { publicFallbackSnapshot, buildSocialManifest, buildCardHtml } from '../scripts/refresh-social-graphics.mjs';
const snapshot={schemaVersion:'v2',generatedAt:'2026-12-01',venues:[{venue_id:'bar',venue_type:'cal_bar'},{venue_id:'community',venue_type:'community_location'}],games:[{game_id:'g',game_status:'completed'}],watchParties:[],fanCounts:[],venueHistoryCounts:[],venueSeasonCounts:[],fanExperiences:[],siteMode:'directory'};
test('optional seasonal mode accepts only the two public enum values',()=>{
  assert.equal(publicFallbackSnapshot(snapshot).siteMode,'directory');
  assert.equal(publicFallbackSnapshot({...snapshot,siteMode:'football'}).siteMode,'football');
  assert.throws(()=>publicFallbackSnapshot({...snapshot,siteMode:'private'}),/siteMode/);
  assert.throws(()=>publicFallbackSnapshot({...snapshot,privateField:'x'}),/unexpected public fields/);
  const {siteMode,...legacy}=snapshot;
  assert.equal('siteMode' in publicFallbackSnapshot(legacy),false);
});
test('directory metadata is reversible and keeps game cards for historical links',()=>{
  const runtime={indexHtml:'<div id="directory-splash-copy">',core:{selectDefaultGame:games=>games[0],gameRouteParam:()=> 'pittsburgh'},config:{schedule:{homeTimeZone:'America/Los_Angeles'},terminology:{designatedVenuePlural:'Cal Bars'},brand:{assets:{socialCardsDirectory:'assets/social-cards'}}}};
  const models=[{gameId:'g',slug:'pittsburgh',title:'Pittsburgh',locationCount:2,watchPartyCount:0,imagePath:'assets/social-cards/pittsburgh.png'}];
  const directory=buildSocialManifest(snapshot,models,runtime);
  assert.equal(directory.directory.locations_mapped,1);
  assert.equal(directory.games.length,1);
  assert.equal(buildSocialManifest({...snapshot,siteMode:'football'},models,runtime).directory,undefined);
  assert.equal(buildSocialManifest(snapshot,models,{...runtime,indexHtml:''}).directory,undefined);
});

test('directory card uses the same artwork and template as game cards with only the Cal Bar count',()=>{
  const runtime={root:process.cwd(),colors:{navy:'#08152e',gold:'#fdb515',white:'#ffffff',mutedNavy:'#263756'},config:{brand:{assets:{mark:'assets/brand-mark.svg'}},terminology:{designatedVenueSingular:'Cal Bar',designatedVenuePlural:'Cal Bars'},social:{brandLabel:'CAL GOLDEN BARS',headline:'Find your Cal crowd.',support:'Join a nearby Watch Party, or plan one of your own.'}}};
  const card=buildCardHtml({kind:'directory',title:'Cal Bar Directory',locationCount:15},runtime);
  assert.match(card,/<h1 class="game-title game-title--extra-long">Cal Bar Directory<\/h1>/);
  assert.match(card,/<span class="metric-number">15<\/span>/);
  assert.match(card,/<span>CAL BARS<\/span><span>MAPPED<\/span>/);
  assert.match(card,/<p class="headline">Find your Cal crowd\.<\/p>/);
  assert.doesNotMatch(card,/<span>WATCH<\/span>|<p class="support">|<div class="metric-separator"/);
  assert.match(buildCardHtml({kind:'directory',title:'Cal Bar Directory',locationCount:1},runtime),/<span>CAL BAR<\/span>/);
  const game=buildCardHtml({title:'Cal vs. UCLA',locationCount:42,watchPartyCount:15},runtime);
  assert.match(game,/<span>WATCH<\/span><span>PARTIES<\/span>/);
  assert.match(game,/<span>LOCATIONS<\/span><span>MAPPED<\/span>/);
  assert.match(game,/<p class="support">/);
});
