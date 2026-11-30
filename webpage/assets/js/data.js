/* All numbers on this page come from the submitted paper (main-8page.tex),
   the supplementary PDF (supp.tex / sec8/X_supp.tex) and the README files that
   ship with the videos in supp/video. Edit here, not in site.js. */

window.H2 = {};

/* ---------------------------------------------------------------- Tab. 2 */
H2.tasks = [
  { key: "egg", label: "Egg", full: "fill_egg_holder", group: "hard" },
  { key: "toolbox", label: "Toolbox", full: "store_tools_in_toolbox", group: "hard" },
  { key: "pack", label: "Pack", full: "pack_objects_into_boxes", group: "hard" },
  { key: "mugs", label: "Mugs", full: "hang_mugs", group: "hard" },
  { key: "organize", label: "Organize", full: "organize_table", group: "hard" },
  { key: "plug", label: "Plug", full: "plug_in_charger", group: "ins" },
  { key: "key", label: "Key", full: "insert_key", group: "ins" },
  { key: "tubes", label: "Tubes", full: "insert_tubes", group: "ins" },
  { key: "all", label: "All 8", full: "average over the eight tasks", group: "avg" },
];
// order: egg toolbox pack mugs organize | plug key tubes | all
H2.mainSeries = [
  { name: "Harness² (ours)", color: "var(--c-ours)", ours: true, v: [48.9, 79.4, 47.4, 41.1, 47.3, 97.6, 95.2, 95.2, 69.0] },
  { name: "Leaderboard best per task", color: "var(--c-best)", v: [6.0, 10.0, 30.0, 32.0, 36.0, 70.0, 32.0, 92.0, 38.5] },
  { name: "PyRUA-Lean", color: "var(--c-pyrua)", v: [6.0, 0.0, 30.0, 12.0, 4.0, 16.0, 0.0, 50.0, 14.8] },
  { name: "Auriga", color: "var(--c-auriga)", v: [0.7, 0.0, 14.7, 4.0, 19.3, 20.7, 0.0, 46.0, 13.2] },
  { name: "π0.5", color: "var(--c-pi)", v: [0.0, 0.0, 2.7, 0.0, 0.0, 0.0, 0.0, 3.3, 0.8] },
  { name: "Astra, direct control", color: "var(--c-astra)", off: true, v: [0, 0, 0, 0, 0, 0, 0, 0, 0] },
];

/* ------------------------------------------------- simulation rollouts */
const SIM = "webpage/assets/video/sim/";
const PST = "webpage/assets/poster/";
function simClip(file, label, note, extra) {
  return Object.assign({ src: SIM + file + ".mp4", poster: PST + "sim_" + file + ".jpg", label, note }, extra || {});
}
H2.simTasks = [
  {
    id: "plug", name: "Plug in Charger", task: "plug_in_charger", result: "161 / 165 (97.6%)", speed: "1× real time",
    instruction: "Pick up the charger, hand it over, and plug it into the power strip.",
    desc: "Episodes of the full evaluation run, replayed step by step. π0.5 grasps, carries and hands over; Astra aligns and inserts with KPNet.",
    clips: [
      simClip("plug_01_opposite_left-arm_far_s0L2", "s0 L2", "opposite side · left arm · far · success at step 254"),
      simClip("plug_02_opposite_right-arm_near_s0L6", "s0 L6", "opposite side · right arm · near · success at step 252"),
      simClip("plug_03_same-side_left-arm_near_s1L16", "s1 L16", "same side · left arm · near · success at step 334"),
      simClip("plug_04_same-side_right-arm_far_s2L30", "s2 L30", "same side · right arm · far · success at step 384"),
      simClip("plug_05_opposite_left-arm_near_rot-24deg_s0L51", "s0 L51", "opposite side · left arm · near, charger rotated −24° · step 280"),
      simClip("plug_06_same-side_right-arm_near_rot-28deg_s2L13", "s2 L13", "same side · right arm · charger −28°, strip −30° · step 350"),
    ],
  },
  {
    id: "key", name: "Insert Key", task: "insert_key", result: "157 / 165 (95.2%)", speed: "0.5× (slowed)",
    instruction: "Pick up the key, hand it over, insert it into the lock and turn it.",
    desc: "Frozen configuration of the official run; all 12 recorded episodes succeed. Played at 0.5×.",
    clips: [
      simClip("insert_key_S0-L00", "s0 L0", "key left, lock right"),
      simClip("insert_key_S0-L01", "s0 L1", "key right, lock left"),
      simClip("insert_key_S0-L14", "s0 L14", "key left, lock right"),
      simClip("insert_key_S0-L15", "s0 L15", "key right, lock left"),
      simClip("insert_key_S1-L01", "s1 L1", "key left, lock right"),
      simClip("insert_key_S1-L02", "s1 L2", "key right, lock left"),
      simClip("insert_key_S1-L37", "s1 L37", "key right, lock left"),
      simClip("insert_key_S1-L48", "s1 L48", "key left, lock right"),
      simClip("insert_key_S2-L00", "s2 L0", "key right, lock left"),
      simClip("insert_key_S2-L02", "s2 L2", "key left, lock right"),
      simClip("insert_key_S2-L07", "s2 L7", "key left, lock right"),
      simClip("insert_key_S2-L44", "s2 L44", "key right, lock left"),
    ],
  },
  {
    id: "tubes", name: "Insert Tubes", task: "insert_tubes", result: "157 / 165 (95.2%)", speed: "0.5× (slowed)",
    instruction: "Insert the three test tubes into the rack.",
    desc: "Frozen configuration; 11 of 12 recorded episodes succeed. Played at 0.5×.",
    clips: [
      simClip("insert_tubes_S0-L00", "s0 L0", "1 tube left, 2 right"),
      simClip("insert_tubes_S0-L04", "s0 L4", "2 tubes left, 1 right"),
      simClip("insert_tubes_S0-L17", "s0 L17", "2 tubes left, 1 right"),
      simClip("insert_tubes_S0-L18", "s0 L18", "1 tube left, 2 right"),
      simClip("insert_tubes_S1-L00", "s1 L0", "1 tube left, 2 right"),
      simClip("insert_tubes_S1-L01", "s1 L1", "2 tubes left, 1 right"),
      simClip("insert_tubes_S1-L32", "s1 L32", "2 tubes left, 1 right"),
      simClip("insert_tubes_S1-L35", "s1 L35", "1 tube left, 2 right"),
      simClip("insert_tubes_S2-L00", "s2 L0", "1 tube left, 2 right"),
      simClip("insert_tubes_S2-L02", "s2 L2", "2 tubes left, 1 right"),
      simClip("insert_tubes_S2-L04", "s2 L4", "1 tube left, 2 right"),
    ],
  },
  {
    id: "egg", name: "Fill Egg Holder", task: "fill_egg_holder", result: "92 / 188 (48.9%)", speed: "1× real time",
    instruction: "Move the four eggs from the basket into the egg holder.",
    desc: "Final configuration, vision only; episodes continue until the arms are back home.",
    clips: [
      simClip("egg_01_basket-left_eggs-square_s2L9", "s2 L9", "basket left · eggs in a square · success at step 579"),
      simClip("egg_02_basket-right_eggs-diamond_s2L16", "s2 L16", "basket right · eggs in a diamond · step 582"),
      simClip("egg_03_basket-left-far_eggs-clustered_s0L40", "s0 L40", "basket left, far · eggs clustered on one side · step 617"),
      simClip("egg_04_basket-right_eggs-ring_s0L32", "s0 L32", "basket right · eggs in a ring along the wall · step 705"),
    ],
  },
  {
    id: "toolbox", name: "Store Tools in Toolbox", task: "store_tools_in_toolbox", result: "131 / 165 (79.4%)", speed: "1× real time",
    instruction: "Put the hammer, wrench, pliers and tape measure into their slots in the toolbox.",
    desc: "Configuration of the official run, vision only: SegNet + in-hand KPNet.",
    clips: [
      simClip("store_tools_01_box-left_s0L2", "s0 L2", "box on the left · success at step 639"),
      simClip("store_tools_02_box-center-far_tools-spread_s0L30", "s0 L30", "box centre-far · tools spread out · step 643"),
      simClip("store_tools_03_box-center_s1L14", "s1 L14", "box centre-right · step 631"),
      simClip("store_tools_04_box-right_s0L31", "s0 L31", "box on the right · step 657"),
    ],
  },
  {
    id: "pack", name: "Pack (base)", task: "pack_objects_into_boxes", result: "83 / 165 (50.3%)", speed: "1× real time",
    instruction: "Pack the four objects into the box.",
    desc: "Base layouts, earlier frozen configuration (83/165); the latest version reaches 96/165 base and 33/90 random (mean 47.4%, Tab. 2).",
    clips: [
      simClip("pack_objects_into_box_S0-L16", "s0 L16", "box on the left"),
      simClip("pack_objects_into_box_S0-L21", "s0 L21", "box on the right"),
      simClip("pack_objects_into_box_S1-L00", "s1 L0", "box on the left"),
      simClip("pack_objects_into_box_S1-L03", "s1 L3", "box on the right"),
      simClip("pack_objects_into_box_S1-L12", "s1 L12", "box on the right"),
      simClip("pack_objects_into_box_S1-L14", "s1 L14", "box on the right"),
      simClip("pack_objects_into_box_S1-L50", "s1 L50", "box on the left"),
      simClip("pack_objects_into_box_S2-L02", "s2 L2", "box on the right"),
      simClip("pack_objects_into_box_S2-L16", "s2 L16", "box on the right"),
      simClip("pack_objects_into_box_S2-L51", "s2 L51", "box on the left"),
    ],
  },
  {
    id: "packrand", name: "Pack (random)", task: "pack_objects_into_boxes, random layouts", result: "33 / 90 (36.7%)", speed: "1× real time",
    instruction: "Pack the four objects into the box.",
    desc: "Random layouts: object models never seen in training.",
    clips: [
      simClip("pack_objects_into_box_random_S0-L01", "s0 L1", "unseen objects · blue room, box on the right"),
      simClip("pack_objects_into_box_random_S0-L11", "s0 L11", "unseen objects · red room, box on the right"),
      simClip("pack_objects_into_box_random_S0-L29", "s0 L29", "unseen objects · teal room, box on the right"),
      simClip("pack_objects_into_box_random_S1-L03", "s1 L3", "unseen objects · red room, box on the right"),
      simClip("pack_objects_into_box_random_S1-L15", "s1 L15", "unseen objects · teal room, box on the right"),
      simClip("pack_objects_into_box_random_S1-L27", "s1 L27", "unseen objects · orange room, box on the right"),
      simClip("pack_objects_into_box_random_S2-L00", "s2 L0", "unseen objects · orange room, box on the left"),
      simClip("pack_objects_into_box_random_S2-L06", "s2 L6", "unseen objects · magenta room, box on the right"),
      simClip("pack_objects_into_box_random_S2-L11", "s2 L11", "unseen objects · teal room, box on the right"),
      simClip("pack_objects_into_box_random_S2-L17", "s2 L17", "unseen objects · azure room, box on the right"),
      simClip("pack_objects_into_box_random_S2-L23", "s2 L23", "unseen objects · teal room, box on the left"),
    ],
  },
  {
    id: "organize", name: "Organize Table", task: "organize_table", result: "78 / 165 (47.3%)", speed: "1× real time",
    instruction: "Put the mouse, the alarm clock and the figure in their places.",
    desc: "Successful episodes on official layouts, three per seed.",
    clips: [
      simClip("organize_table_S0-L01", "s0 L1", "official layout"),
      simClip("organize_table_S0-L17", "s0 L17", "official layout"),
      simClip("organize_table_S0-L46", "s0 L46", "official layout"),
      simClip("organize_table_S1-L04", "s1 L4", "official layout"),
      simClip("organize_table_S1-L22", "s1 L22", "official layout"),
      simClip("organize_table_S1-L26", "s1 L26", "official layout"),
      simClip("organize_table_S2-L01", "s2 L1", "official layout"),
      simClip("organize_table_S2-L14", "s2 L14", "official layout"),
      simClip("organize_table_S2-L38", "s2 L38", "official layout"),
    ],
  },
];

/* ------------------------------------------------------- vision tools */
const TOOL = "webpage/assets/video/tools/";
H2.toolClips = [
  { id: "plug_01", label: "s0 L2 · opposite, far", src: TOOL + "plug_01_opposite_left-arm_far_s0L2_kpnet-pnp.mp4", poster: PST + "tools_plug_01_opposite_left-arm_far_s0L2_kpnet-pnp.jpg", json: "plug_01_opposite_left-arm_far_s0L2_kpnet-pnp" },
  { id: "plug_02", label: "s0 L6 · opposite, near", src: TOOL + "plug_02_opposite_right-arm_near_s0L6_kpnet-pnp.mp4", poster: PST + "tools_plug_02_opposite_right-arm_near_s0L6_kpnet-pnp.jpg", json: "plug_02_opposite_right-arm_near_s0L6_kpnet-pnp" },
  { id: "plug_04", label: "s2 L30 · same side, far", src: TOOL + "plug_04_same-side_right-arm_far_s2L30_kpnet-pnp.mp4", poster: PST + "tools_plug_04_same-side_right-arm_far_s2L30_kpnet-pnp.jpg", json: "plug_04_same-side_right-arm_far_s2L30_kpnet-pnp" },
  { id: "plug_05", label: "s0 L51 · opposite, rotated −24°", src: TOOL + "plug_05_opposite_left-arm_near_rot-24deg_s0L51_kpnet-pnp.mp4", poster: PST + "tools_plug_05_opposite_left-arm_near_rot-24deg_s0L51_kpnet-pnp.jpg", json: "plug_05_opposite_left-arm_near_rot-24deg_s0L51_kpnet-pnp" },
  { id: "plug_06", label: "s2 L13 · same side, rotated", src: TOOL + "plug_06_same-side_right-arm_near_rot-28deg_s2L13_kpnet-pnp.mp4", poster: PST + "tools_plug_06_same-side_right-arm_near_rot-28deg_s2L13_kpnet-pnp.jpg", json: "plug_06_same-side_right-arm_near_rot-28deg_s2L13_kpnet-pnp" },
];
H2.toolboxClips = [
  { id: "tb_01", label: "s0 L2 · box left", src: TOOL + "store_tools_01_box-left_s0L2_seg-kpnet.mp4", poster: PST + "tools_store_tools_01_box-left_s0L2_seg-kpnet.jpg" },
  { id: "tb_02", label: "s0 L30 · box centre-far, tools spread", src: TOOL + "store_tools_02_box-center-far_tools-spread_s0L30_seg-kpnet.mp4", poster: PST + "tools_store_tools_02_box-center-far_tools-spread_s0L30_seg-kpnet.jpg" },
  { id: "tb_03", label: "s1 L14 · box centre", src: TOOL + "store_tools_03_box-center_s1L14_seg-kpnet.mp4", poster: PST + "tools_store_tools_03_box-center_s1L14_seg-kpnet.jpg" },
  { id: "tb_04", label: "s0 L31 · box right", src: TOOL + "store_tools_04_box-right_s0L31_seg-kpnet.mp4", poster: PST + "tools_store_tools_04_box-right_s0L31_seg-kpnet.jpg" },
];
/* Per-episode logs shipped with the overlay videos (supp/video/vision_tools/*.json):
   stages executed by the student, and every call of measure_plug_offset with the
   reading returned to Astra: [step, status, dx, dy, dz (mm), dyaw (deg), charger kps, strip kps]. */
H2.toolLogs = {"plug_02_opposite_right-arm_near_s0L6_kpnet-pnp":{"frames":253,"fps":25,"stages":[[0,40,"grasp_charger"],[40,70,"carry_to_handover"],[70,135,"handover_charger"]],"calls":[[135,"failed",null,null,null,null,8,0],[155,"failed",null,null,null,null,8,0],[170,"ok",10.83,-10.88,34.73,-61.68,8,3],[175,"ok",-13.53,5.68,33.52,-25.5,8,3],[180,"ok",6.65,4.96,33.63,-46.07,8,3],[185,"ok",-2.93,3.01,33.65,-31.32,8,3],[190,"ok",-3.63,3.67,33.73,-19.66,8,5],[195,"ok",-4.54,2.27,33.7,-7.68,8,5],[200,"ok",2.08,-3.52,33.63,-0.0,8,6],[205,"ok",-0.06,0.12,15.51,0.14,8,6],[210,"ok",0.02,0.3,4.6,-0.03,8,6],[215,"ok",0.23,0.32,0.11,0.08,8,5]]},"plug_05_opposite_left-arm_near_rot-24deg_s0L51_kpnet-pnp":{"frames":281,"fps":25,"stages":[[0,40,"grasp_charger"],[40,65,"carry_to_handover"],[65,125,"handover_charger"]],"calls":[[125,"failed",null,null,null,null,8,0],[150,"ok",10.48,42.48,14.23,-81.93,8,5],[170,"ok",2.6,0.56,28.96,-37.95,8,3],[185,"ok",1.67,-15.2,28.87,-3.16,8,5],[190,"ok",0.87,-0.13,18.91,-0.45,8,6],[195,"ok",-0.11,-0.23,13.23,0.66,8,4],[200,"ok",0.18,-0.21,5.5,-1.1,8,4],[205,"ok",0.19,0.08,0.14,-0.73,8,4]]},"plug_01_opposite_left-arm_far_s0L2_kpnet-pnp":{"frames":255,"fps":25,"stages":[[0,35,"grasp_charger"],[35,80,"carry_to_handover"],[80,135,"handover_charger"]],"calls":[[135,"failed",null,null,null,null,8,0],[165,"failed",null,null,null,null,8,2],[170,"ok",13.97,9.1,36.85,42.73,8,3],[190,"ok",27.33,-23.08,44.88,-1.11,8,7],[200,"ok",0.16,0.23,44.81,-0.04,8,6],[205,"ok",-0.12,-0.04,14.99,-0.16,8,5],[210,"ok",0.1,0.36,3.63,-0.99,8,5],[215,"ok",-0.05,0.26,0.04,-1.09,8,4]]},"plug_04_same-side_right-arm_far_s2L30_kpnet-pnp":{"frames":385,"fps":25,"stages":[[0,45,"grasp_charger"],[45,70,"relocate_charger"],[70,115,"grasp_charger"],[115,140,"carry_to_handover"],[140,225,"handover_charger"]],"calls":[[225,"failed",null,null,null,null,8,0],[230,"failed",null,null,null,null,8,0],[235,"failed",null,null,null,null,8,0],[245,"failed",null,null,null,null,8,0],[250,"ok",0.26,-43.92,44.83,82.1,8,3],[255,"ok",-19.39,-28.5,44.34,88.95,8,3],[260,"failed",null,null,null,null,8,2],[265,"failed",null,null,null,null,8,2],[270,"ok",-15.73,19.31,50.84,52.39,8,4],[275,"failed",null,null,null,null,8,2],[280,"failed",null,null,null,null,8,2],[285,"ok",-3.25,-12.98,40.04,16.87,8,3],[290,"ok",-4.62,-2.26,39.55,4.87,8,4],[295,"ok",-2.12,2.01,21.62,0.27,8,3],[300,"ok",-0.67,0.31,13.9,1.78,8,3],[305,"ok",-0.27,-0.34,6.81,0.82,8,3],[310,"ok",-0.07,-0.11,-0.03,0.97,8,3]]},"plug_06_same-side_right-arm_near_rot-28deg_s2L13_kpnet-pnp":{"frames":351,"fps":25,"stages":[[0,35,"grasp_charger"],[35,65,"relocate_charger"],[65,105,"grasp_charger"],[105,130,"carry_to_handover"],[130,185,"handover_charger"]],"calls":[[185,"failed",null,null,null,null,8,0],[215,"failed",null,null,null,null,8,2],[220,"failed",null,null,null,null,8,2],[225,"failed",null,null,null,null,8,2],[230,"failed",null,null,null,null,8,2],[250,"ok",-10.18,-49.96,116.98,-43.01,8,3],[255,"ok",-3.3,-7.42,96.94,-30.28,8,7],[260,"ok",-1.97,-0.65,57.17,-19.02,8,5],[265,"ok",-1.36,0.77,32.21,-6.89,8,5],[270,"ok",-0.53,0.43,15.11,0.25,8,6],[275,"ok",-0.64,-0.09,9.7,1.21,8,6],[280,"ok",-0.32,-0.71,3.72,0.53,8,6],[285,"ok",-0.45,-0.54,0.1,0.33,8,6]]}};

/* --------------------------------------------------------- real robot */
const REAL = "webpage/assets/video/real/";
const REAL1X = "webpage/assets/video/real_1x/";  /* same 30 trials at real speed, every 30 fps frame of the recording */
function trial(task, res, n, layout, secs, note) {
  const id = `${task}_${res}_${n}`;
  return { id, ok: res === "success", n, layout, secs, note, src: REAL + id + ".mp4", src1x: REAL1X + id + ".mp4", poster: PST + "real_" + id + ".jpg" };
}
H2.realTasks = [
  {
    id: "plug", name: "Plug in Charger", result: "9 / 10", time: "100 s",
    rule: "Success: the charger is plugged into the power strip.",
    trials: [
      trial("plug", "success", "01", "seed1 L17", 143, ""),
      trial("plug", "success", "02", "seed1 L2", 107, ""),
      trial("plug", "success", "03", "seed1 L19", 119, ""),
      trial("plug", "success", "04", "off18 L2", 119, ""),
      trial("plug", "success", "05", "off18 L8", 120, ""),
      trial("plug", "success", "06", "off18 L13", 116, ""),
      trial("plug", "success", "07", "seed1 L18", 113, ""),
      trial("plug", "success", "08", "seed1 L4", 120, ""),
      trial("plug", "success", "09", "seed1 L27", 114, ""),
      trial("plug", "failure", "01", "seed1 L14", 137, "Failure: the plug jammed during insertion (stages S4–S6)."),
    ],
  },
  {
    id: "key", name: "Insert Key", result: "9 / 10", time: "137 s",
    rule: "Success: Astra's final verdict is True.",
    trials: [
      trial("key", "success", "01", "s1 L28", 145, ""),
      trial("key", "success", "02", "s1 L28", 151, ""),
      trial("key", "success", "03", "s1 L28", 145, ""),
      trial("key", "success", "04", "s1 L28", 141, ""),
      trial("key", "success", "05", "s1 L28", 135, ""),
      trial("key", "success", "06", "s1 L28", 147, ""),
      trial("key", "success", "07", "s1 L10", 137, ""),
      trial("key", "success", "08", "s1 L17", 136, ""),
      trial("key", "success", "09", "s2 L16", 136, ""),
      trial("key", "failure", "01", "s0 L53", 155, "Failure: KPNet returned no valid measurement within 15 frames, and Astra stopped after the alignment stage."),
    ],
  },
  {
    id: "egg", name: "Fill Egg Holder", result: "5 / 10", time: "219 s",
    rule: "Success: all four eggs end up in the holder; anything less is a failure.",
    trials: [
      trial("egg", "success", "01", "s1 L21", 205, "4/4 eggs placed."),
      trial("egg", "success", "02", "s1 L21", 241, "4/4 eggs placed."),
      trial("egg", "success", "03", "s1 L21", 218, "4/4 eggs placed."),
      trial("egg", "success", "04", "s1 L21", 216, "4/4 eggs placed."),
      trial("egg", "success", "05", "s1 L21", 219, "4/4 eggs placed. Astra itself reported failure without giving a reason; by the four-egg rule the trial counts as a success."),
      trial("egg", "failure", "01", "s1 L21", 266, "3/4 eggs placed."),
      trial("egg", "failure", "02", "s1 L21", 301, "3/4 eggs placed (run stopped)."),
      trial("egg", "failure", "03", "s1 L7", 203, "3/4 eggs placed."),
      trial("egg", "failure", "04", "s1 L21", 217, "2/4 eggs placed."),
      trial("egg", "failure", "05", "real layout", 379, "2/4 eggs placed (run stopped)."),
    ],
  },
];

/* -------------------------------------------------------- stage chains */
H2.chains = {
  plug: {
    name: "plug_in_charger",
    stages: [
      { id: "S1", name: "grasp_charger", tags: [["vla", "π0.5"]], text: "The VLA skill grasps the charger in closed loop at the control rate (25 Hz), without VLM calls. On same-side layouts the charger is first moved to the opposite side of the table by an additional relocate stage." },
      { id: "S2", name: "carry_to_handover", tags: [["vla", "π0.5"]], text: "The same π0.5 student, conditioned on the stage instruction, carries the charger to the handover pose. Control-limited: the VLM chooses the right action but cannot execute contact-rich motion reliably at tens of seconds per call." },
      { id: "S3", name: "handover_charger", tags: [["vla", "π0.5"]], text: "Bimanual handover. In the takeover probe the student matches the teacher here (20/28 with an earlier student, 28/28 after DAgger and full-range layouts)." },
      { id: "S4", name: "measure → align", tags: [["vlm", "Astra"], ["loc", "KPNet + PnP"]], text: "Perception-limited: the plug must be aligned within ~2 mm and 3°. Astra calls measure_plug_offset, which runs KPNet on the wrist image of the receiving arm, recovers both poses by PnP, and returns the plug-to-outlet offset (median error 0.5 mm over 1174 frames). Astra moves by the reading and measures again." },
      { id: "S5", name: "insert", tags: [["vlm", "Astra"], ["loc", "KPNet + PnP"]], text: "Astra descends once the measured offset is inside the funnel. Without the localizer the student aligns by itself and reaches only 4–9 mm: 2/15 vs. 15/15 on the same layouts (Tab. 3)." },
      { id: "S6", name: "release → reset", tags: [["vlm", "Astra"]], text: "Astra releases the charger and resets the arms, chunk by chunk. This is the slowest part of a simulated episode (28 chunks, 756 s)." },
    ],
    note: "S4–S6 are performed by Astra with the KPNet offset tool. The guarded visual servo runs as a script on insert_key and insert_tubes.",
  },
  key: {
    name: "insert_key",
    stages: [
      { id: "S1", name: "grasp–lift", tags: [["vla", "π0.5"], ["loc", "templates (head)"]], text: "Head-camera templates locate the key; the π0.5 student grasps and lifts it." },
      { id: "S2", name: "carry", tags: [["code", "script"]], text: "A compiled script carries the key to the handover pose at the control rate: Astra applied the same rule in every episode, so the outer agent turned it into code." },
      { id: "S3", name: "handover", tags: [["vla", "π0.5"]], text: "Handover by the student. Unfreezing the vision encoder made this stage collapse (90 → 35 of 100 handovers), so the deployed students keep it frozen." },
      { id: "S4", name: "measure key offset", tags: [["loc", "KPNet + PnP (wrist)"]], text: "measure_key_offset detects keypoints of the key and the lock in the wrist image of the receiving arm, recovers both poses by PnP, and returns the tip-to-keyhole offset δ; a reading is invalid when too few keypoints are visible." },
      { id: "S5", name: "insert–turn", tags: [["code", "guarded servo"]], text: "The guarded visual servo of Eqs. (1)–(2) runs as a script: it corrects δ at a fixed height and descends only inside the funnel, retracts and re-measures after a failed insertion, turns the key, and regrasps when the wrist reaches its joint limit. The insertion recipe was reused from plug_in_charger." },
    ],
    note: "Astra still sequences the stages, judges success from new images, and recovers from unexpected states.",
  },
};

/* ------------------------------------- real robot: pi0.5 baseline (Supp. Sec. G)
   pi0.5 post-trained on 100 teleoperated demonstrations per task, same setup, 10 trials per task,
   in recording order. Success counts follow Supp. Tab. 21; per-trial labels read from the final frame
   (egg: four eggs in the holder; key: 0/10, all failures; plug: unlabeled until confirmed). */
const P05 = "webpage/assets/video/real_pi05/";
function ptrials(task, secs, oks) {
  return secs.map((sec, i) => {
    const n = String(i + 1).padStart(2, "0"), id = `${task}_trial_${n}`;
    return { id, ok: oks ? oks[i] : null, n, layout: "", secs: sec, note: "", src: P05 + id + ".mp4", poster: PST + "pi05_" + id + ".jpg" };
  });
}
H2.pi05Tasks = [
  { id: "plug", name: "Plug in Charger", result: "2 / 10", trials: ptrials("plug", [205, 273, 282, 348, 262, 496, 835, 401, 265, 263]) },
  { id: "key", name: "Insert Key", result: "0 / 10", trials: ptrials("key", [207, 191, 166, 152, 436, 607, 135, 192, 187, 266], Array(10).fill(false)) },
  { id: "egg", name: "Fill Egg Holder", result: "5 / 10", trials: ptrials("egg", [154, 165, 280, 565, 194, 760, 922, 210, 229, 407], [false, false, false, true, true, false, true, false, true, true]) },
];
