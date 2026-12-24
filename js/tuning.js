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
  BOSS: { w: 40, h: 30, hp: 6, charge: 3.2, aim: 50, stun: 110, hoverY: 114, hoverAmp: 110, bolt: 95, shell: 0.7, flip: 100, reach: 46 },
};
