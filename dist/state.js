"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadState = loadState;
exports.saveState = saveState;
exports.getState = getState;
exports.setState = setState;
const fs_1 = require("fs");
const path_1 = require("path");
const STATE_PATH = (0, path_1.join)(__dirname, '..', 'data', 'sentinel-state.json');
let state = {};
function loadState() {
    try {
        if ((0, fs_1.existsSync)(STATE_PATH)) {
            state = JSON.parse((0, fs_1.readFileSync)(STATE_PATH, 'utf-8'));
        }
    }
    catch {
        state = {};
    }
}
function saveState() {
    const dir = (0, path_1.dirname)(STATE_PATH);
    if (!(0, fs_1.existsSync)(dir))
        (0, fs_1.mkdirSync)(dir, { recursive: true });
    (0, fs_1.writeFileSync)(STATE_PATH, JSON.stringify(state, null, 2));
}
function getState(watcher) {
    return state[watcher] ?? {};
}
function setState(watcher, value) {
    state[watcher] = value;
    saveState();
}
