// The one worker of the page, and the two sets of measured heights it is asked for once.
export const worker = new Worker('worker.js'); const asked = {};
const once = (k, file) => { if (!asked[k]) asked[k] = 1, worker.postMessage({ k, url: new URL(file, location.href).href }); };
export const patch = () => once('patch', 'matterhorn.bin'), earth = () => once('earth', 'earth.bin');
