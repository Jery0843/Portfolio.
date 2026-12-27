// Shared between the pages and their 3D sets: what is filtered, selected, typed or filled in.
export const board = $state<{ skillGroup: string; skill: number; certs: number[] | null; filled: boolean[]; text: string; sending: boolean; sent: number }>({ skillGroup: 'All', skill: 0, certs: null, filled: [false, false, false, false], text: '', sending: false, sent: 0 });
// Which set is on screen, and whether a page transition is hiding it.
export const scene = $state({ shown: '', covered: false });
