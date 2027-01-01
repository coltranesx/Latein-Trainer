import { adjektive } from './adjektive.js';
import { nomen } from './nomen.js';
import { relativpronomen } from './relativpronomen.js';
import { imperfekt, praesens } from './verben.js';
import { vis } from './vis.js';

/** Alle Formenthemen in der Reihenfolge des Formentrainers. */
export const formen = [nomen, adjektive, relativpronomen, vis, praesens, imperfekt];
