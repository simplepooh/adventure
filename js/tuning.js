// All tuning numbers live here (plan T2). Units: pixels and frames at 60 Hz.
// Movement metrics were measured by the automated test and are frozen for level design:
//   base jump 37.6 px (clears 2 tiles, not 3)      루나 double jump 73.4 px (clears 4 tiles, not 5)
//   곰비 jump distance 48 px                        타이 jump + dash 129.6 px
export const T = {
  W: 384, H: 216, TILE: 16, STEP_MS: 1000 / 60,
  GRAV: 0.3, MAXFALL: 5.5, JUMP_CUT: 2,
  COYOTE: 6, JBUF: 6,
  ACC: 0.25, DEC: 0.3, AIRACC: 0.18,
  HW: 5, HH: 20, // half width and full height of the player hitbox
  // order = swap order and HUD order
  chars: [
    { id: 'gombi', speed: 1.5, jump: 4.9 },
    { id: 'tai', speed: 2.1, jump: 4.9, dashSpd: 4.8, dashT: 14, dashCd: 26 },
    { id: 'luna', speed: 1.8, jump: 4.9, jump2: 4.8, glide: 1.4 },
  ],
  POUND_V: 6.5, POUND_HOP: 3.6, POUND_R: 34,
  SPIN_T: 14, SPIN_R: 18,
  STOMP_V: 3.8, PUSH_SPD: 0.9,
  INVULN: 90, HP: 3, SWAP_T: 9, HURT_T: 12,
  // A swap in mid-air lets the new friend float for a moment (once per jump), so the next button
  // can be reached in time on a touch screen as well. It never adds height.
  SWAP_HANG: 26, HANG_FALL: 0.35,
  ROBOT_SPD: 0.5,
  SAFE_EDGE: 2.5,                      // after a fall: at least this many tiles from the edge
  AID_FALLS: 2, OFFER_FAILS: 3,        // helper platform after 2 falls; assist mode is offered after 3 lost tries
  // World 2 and 3 devices
  ICE_ACC: 0.07, ICE_DEC: 0.04,        // ice: 타이 and 루나 slide, 곰비 is heavy and keeps his grip
  SPRING_V: 7.4, SPRING_POUND: 9.2,    // spring: +5 tiles; 곰비's pound on it: +8 tiles
  BELT: 0.9,                           // conveyor belt speed
  FAN_ACC: 0.55, FAN_UP: 2.6,          // updraft: lifts 타이 and 루나, not 곰비; a dash cuts through it
  HOP_V: 4.6, HOP_SPD: 0.9, HOP_EVERY: 80,
  ICICLE_WARN: 30, ICICLE_BACK: 260, POUND_SHAKE: 72,
  BOSS2: { w: 44, h: 34, hp: 6, roll: 0.55, stun: 70, throwEvery: 64, throws: 3, tired: 120, slamWarn: 54, stuck: 110, wave: 2.4, crown: 48 },
  BOSS3: { hp: 6, sweep: 2.3, sweepWarn: 46, sweepEvery: 210, bolt: 100, eyeY: 72, eyeUp: 42, robotEvery: 260, cool: 150 },
  BOSS: { w: 40, h: 30, hp: 6, charge: 3.2, aim: 50, stun: 110, hoverY: 114, hoverAmp: 70, rest: 75, bolt: 95, shell: 0.7, flip: 100, reach: 46 },
};
