import { initGlass } from './glass.js';
import { icon, renderIcons } from './icons.js';

export const TRANSLATIONS = {
  "th": {
    "nav_home": "หน้าแรก",
    "nav_exploded": "โมเดล 3D",
    "nav_impact": "ต้นทุนและชุมชน",
    "nav_order": "ทีมผู้จัดทำ",
    "cta_explore3d": "สำรวจโมเดล 3D",
    "cta_present": "โหมดนำเสนอ",
    "cta_impact": "ลองคิดต้นทุนต่อเตา",
    "exp_title": "สำรวจเตาแบบ 3D",
    "exp_sub": "ลากเพื่อหมุน ใช้สองนิ้วเพื่อซูม หรือแตะจุดบนเตาเพื่อดูรายละเอียด",
    "btn_present_mode": "เริ่มนำเสนอ",
    "btn_exit_present": "จบการนำเสนอ",
    "ctrl_render_mode": "มุมมอง",
    "mode_std": "พื้นผิวโลหะ",
    "mode_thermal": "ความร้อน",
    "mode_blueprint": "พิมพ์เขียว",
    "ctrl_explode": "ระยะแยกชิ้นส่วน",
    "btn_assembled": "ประกอบ",
    "btn_exploded": "แยกชิ้น",
    "btn_cutaway": "ผ่าดูภายใน",
    "ctrl_flame": "ระดับเปลวไฟ",
    "flame_off": "ปิดไฟ",
    "flame_med": "ไฟปกติ",
    "flame_turbo": "ไฟแรง",
    "ctrl_sim": "การแสดงผล",
    "toggle_cutaway": "ภาพตัดขวาง",
    "toggle_airflow": "ทิศทางอากาศ",
    "toggle_pins": "จุดบอกชิ้นส่วน",
    "toggle_rotate": "หมุนอัตโนมัติ",
    "btn_reset_cam": "คืนมุมกล้อง",
    "ctrl_assembly": "ลำดับการประกอบ",
    "step1_btn": "1. แยกชิ้น",
    "step2_btn": "2. สวมถัง",
    "step3_btn": "3. จุดไฟ",
    "inspector_title": "รายละเอียดชิ้นส่วน",
    "part_outer_name": "ตัวถังปี๊บ",
    "part_outer_dim": "24 × 24 × 33 ซม.",
    "part_outer_desc": "ปี๊บสี่เหลี่ยมเป็นโครงเตา ช่องว่างระหว่างปี๊บกับถังกลมเปิดทางให้อากาศไหลขึ้นรอบถัง",
    "part_inner_name": "ถังกลมเจาะรู",
    "part_inner_dim": "Ø 19.6 × สูงราว 26 ซม.",
    "part_inner_desc": "ใส่เศษไม้ในถังนี้แล้วจุดจากด้านบน รูหลายแถวเชื่อมช่องลมรอบถังกับชั้นไม้และบริเวณที่แก๊สติดไฟ",
    "part_lid_name": "ฝาบน",
    "part_lid_dim": "ช่องกลม Ø 20 ซม.",
    "part_lid_desc": "ฝาเจาะช่องกลมตรงกับปากถัง ต้องมีขอบหรือจุดยึดรับน้ำหนักถังและเว้นทางออกให้แก๊สร้อน",
    "part_intake_name": "ช่องรับอากาศ",
    "part_intake_dim": "18–20 × 8–10 ซม.",
    "part_intake_desc": "ช่องล่างเปิดรับอากาศให้ไหลไปใต้ถังและขึ้นตามช่องว่างรอบถัง เชื้อเพลิงอยู่ในถังกลมเหนือช่องนี้",
    "airflow_legend_cool": "อากาศเข้า",
    "airflow_legend_hot": "อากาศอุ่นรอบถัง",
    "airflow_legend_burn": "แก๊สจากไม้และเปลวไฟ",
    "ps1_k": "1 / 5   ·   อ้ายมาสี่คน",
    "ps1_t": "เตาปี๊บเพื่อครัวเรือน",
    "ps1_d": "เราตั้งโจทย์ให้ครอบครัวที่มีกิ่งไม้แห้งได้ลองใช้เชื้อเพลิงใกล้บ้าน โดยเริ่มจากปี๊บที่หาได้ในพื้นที่และให้ช่างชุมชนทำหรือซ่อมชิ้นส่วนได้",
    "ps2_k": "2 / 5   ·   โครงสร้าง",
    "ps2_t": "ปี๊บหนึ่งใบ ถังกลมหนึ่งใบ",
    "ps2_d": "ใส่กิ่งไม้ในถังกลมที่เจาะรูหลายแถว จุดไฟจากด้านบน ส่วนช่องสี่เหลี่ยมหน้าเตาเปิดโล่งไว้รับอากาศ",
    "ps3_k": "3 / 5   ·   อากาศ",
    "ps3_t": "รูรอบถังเชื่อมทางลม",
    "ps3_d": "ลมจากช่องล่างไหลรอบถัง รูระดับไม้อาจจ่ายอากาศให้ชั้นเชื้อเพลิง ส่วนรูเหนือกองไม้เปิดให้อากาศอุ่นเข้าไปผสมกับแก๊สที่ลอยขึ้นมา ภาพนี้แสดงแนวทางการไหลที่คาดไว้",
    "ps4_k": "4 / 5   ·   ความร้อน",
    "ps4_t": "แนวไม้สลายตัวเลื่อนลง",
    "ps4_d": "ตามหลักเตาจุดบน แก๊สจากไม้ลอยขึ้นไปติดไฟใกล้ปากเตา ขณะที่แนวไม้สลายตัวเคลื่อนลง สีแสดงหลักการเท่านั้น ยังไม่มีผลวัดอุณหภูมิของเตานี้",
    "ps5_k": "5 / 5   ·   อุปกรณ์เสริม",
    "ps5_t": "ทำเฉพาะชิ้นที่ใช้",
    "ps5_d": "บ้านที่ต้มน้ำเลือกขารองหม้อ บ้านที่ปิ้งย่างเลือกตะแกรงแยกได้ เป้าหมายคือคุมต้นทุนและมีงานให้ช่างในพื้นที่ ทั้งสองแบบยังต้องทดสอบการรับน้ำหนักและทางระบายแก๊ส",
    "imp_eyebrow": "กิจการเพื่อสังคม",
    "imp_h1": "เตาหนึ่งใบ ใช้เงินเท่าไร",
    "imp_lead": "ลองใช้ราคาที่ร้านในชุมชนเสนอมา วัสดุชิ้นไหนมีอยู่แล้วและช่างตรวจว่าใช้ได้ ให้ใส่ 0 บาท อย่าลืมคิดค่าแรงของคนทำเตาด้วย",
    "canvas_title": "ชุมชนได้อะไรจากเตาหนึ่งใบ",
    "canvas_sub": "แนวทางกิจการเพื่อสังคมที่กลุ่มอ้ายมาสี่คนอยากทดลองร่วมกับครัวเรือนและช่างในพื้นที่",
    "c1_t": "เริ่มจากครัวเรือน",
    "c1_d": "คุยกับบ้านที่มีลานกลางแจ้งและมีกิ่งไม้แห้งเหลือจากสวน ถามว่าทำอาหารอะไรบ่อยและจ่ายค่าเชื้อเพลิงต่อมื้อเท่าไร",
    "c2_t": "ใช้ของที่หาได้",
    "c2_d": "หาปี๊บที่รู้ประวัติ ให้ช่างตรวจสภาพและสารเคลือบ ใช้รูปทรงที่มีอยู่เพื่อลดงานขึ้นโครง แล้วคิดราคาชิ้นส่วนแยกกัน",
    "c3_t": "จ่ายค่าแรงให้ช่าง",
    "c3_d": "แนวทางรายได้คือรับประกอบเตาและซ่อมรายชิ้น แยกค่าแรงออกจากค่าวัสดุให้ตรวจได้ เงินส่วนเกินที่กลุ่มตกลงกันอาจช่วยสมทบค่าซ่อมให้ครัวเรือนที่มีงบจำกัด",
    "c4_t": "วัดก่อนสรุปผล",
    "c4_d": "เทียบเวลาต้มน้ำปริมาณเท่ากัน ชั่งเชื้อเพลิง และจดค่าใช้จ่ายต่อครั้งเทียบกับเตาเดิม ส่วนฝุ่นและแก๊สต้องใช้เครื่องวัดก่อนสรุปผล",
    "ord_eyebrow": "ทีมโครงงานกิจการเพื่อสังคม",
    "ord_h1": "กลุ่มอ้ายมาสี่คน",
    "ord_lead": "เราอยากให้เตาที่ทำจากปี๊บเป็นทางเลือกสำหรับบ้านที่มีเศษไม้แห้ง และอยากให้ช่างในชุมชนมีรายได้ทั้งจากการทำเตาและการซ่อม",
    "team_banner_tag": "โครงงาน BIOBOX",
    "team_title": "สี่หน้าที่ในทีมเดียว",
    "team_sub": "งานของกลุ่มครอบคลุมการออกแบบ การคุยกับผู้ใช้ การคิดต้นทุน และการนำเสนอแบบจำลอง",
    "m1_name": "วางแผนโครงงาน",
    "m1_role": "จัดแผนกิจการเพื่อสังคมและประสานงานนำเสนอ",
    "m2_name": "ออกแบบเตา",
    "m2_role": "วางแบบถังเจาะรูและวางแผนทดสอบทางลมกับการรับน้ำหนัก",
    "m3_name": "ศึกษาชุมชน",
    "m3_role": "สอบถามความต้องการของครัวเรือน รวบรวมราคาวัสดุและค่าแรงช่าง",
    "m4_name": "สื่อดิจิทัล",
    "m4_role": "ทำภาพตัดขวางและโมเดล 3D สำหรับอธิบายหลักการทำงานของเตา",
    "footer_copy": "โครงงานกิจการเพื่อสังคม โดยกลุ่มอ้ายมาสี่คน",
    "nav_operation": "หลักการทำงาน",
    "cta_team": "รู้จักทีมผู้จัดทำ",
    "menu": "เมนูหลัก",
    "language": "เลือกภาษา",
    "close": "ปิด",
    "home_spec_tag": "โครงงานกิจการเพื่อสังคม",
    "headline_first": "เตาปี๊บ",
    "headline_second": "ชีวมวล",
    "home_lead": "เริ่มจากปี๊บหนึ่งใบ ใช้กิ่งไม้แห้งเป็นเชื้อเพลิง",
    "home_lead_end": "ออกแบบให้ทำง่าย ซ่อมได้ในชุมชน",
    "see_inside": "ดูภาพ X-Ray",
    "forest_alt": "ภาพจำลองเตาปี๊บจุดไฟด้านบนในลานบ้านกลางแจ้ง",
    "cutaway_alt": "ภาพด้านหน้าปี๊บกว้าง 24 สูง 33 ซม. ถังกลมด้านในมีเส้นผ่านศูนย์กลาง 19.6 สูงประมาณ 26 ซม. เจาะรูรอบถังหลายแถว",
    "slider_label": "เลื่อนเปรียบเทียบตัวถังกับภาพตัดขวาง",
    "outside": "ภายนอก",
    "inside": "ภาพตัดขวาง",
    "principle": "หลักการทำงาน",
    "inside_title": "ทำไมถังกลมต้องเจาะรู",
    "inside_intro": "ลากเส้นเพื่อเปิดผนังปี๊บ หรือแตะภาพตัดขวางเพื่อดูถังกลมทั้งใบ รูหลายแถวรอบถังเชื่อมช่องลมกับห้องเผาไหม้ที่ระดับต่างกัน",
    "step_air": "ใส่ไม้ในถังกลม จุดไฟด้านบน",
    "step_air_desc": "เมื่อแก๊สร้อนลอยออกทางปากเตา อากาศภายนอกจะไหลเข้าช่องสี่เหลี่ยมด้านล่าง ผ่านรอบถังกลมและเข้าสู่ชั้นไม้ทางรูที่อยู่ระดับเชื้อเพลิงได้",
    "step_heat": "ไม้ร้อนแล้วปล่อยแก๊สอะไร",
    "step_heat_desc": "ความร้อนทำให้ไม้สลายตัวและเหลือถ่าน ในบริเวณที่ออกซิเจนจำกัดอาจเกิดแก๊สเชื้อเพลิง เช่น คาร์บอนมอนอกไซด์และไฮโดรเจน แก๊สร้อนลอยขึ้นเหนือกองไม้",
    "step_burn": "รูเหนือกองไม้ช่วยให้แก๊สติดไฟ",
    "step_burn_desc": "อากาศที่ไหลชิดผนังร้อนจะอุ่นขึ้น เมื่อผ่านรูเหนือกองไม้ไปผสมกับแก๊สในสัดส่วนที่เหมาะและร้อนพอ แก๊สจะติดไฟใกล้ปากเตา ขารองหม้อจึงต้องเหลือทางให้แก๊สร้อนไหลออก",
    "air_cta": "เปิดดูทางลมในโมเดล 3D",
    "plan_tag": "โครงสร้างและขนาด",
    "plan_title": "ฝา ถังกลม และปี๊บ",
    "plan_copy": "ขนาดอ้างอิงจากแบบของกลุ่ม ถังกลมเจาะรูรอบผนังหลายแถว ส่วนตะแกรงรองเชื้อเพลิงด้านใน ขารองหม้อ และตะแกรงย่างเป็นแนวคิดที่ต้องลองกับชิ้นงานจริง",
    "download": "ดาวน์โหลดภาพแยกชิ้นส่วน",
    "enlarge": "ขยายภาพแยกชิ้นส่วนเตา",
    "why_title": "ทำไมต้องเป็นปี๊บ",
    "why_desc": "บางบ้านมีกิ่งไม้เหลือจากการตัดแต่งสวน แต่ยังต้องซื้อเชื้อเพลิงมาทำกับข้าว เราเลยเริ่มจากปี๊บที่ขึ้นรูปมาแล้ว ซ้อนถังกลมไว้ข้างใน ช่างในพื้นที่จึงมีโครงเตาให้เริ่มงานได้เลย",
    "prev": "ก่อนหน้า",
    "next": "ถัดไป",
    "thermal_label": "ภาพจำลองความร้อน",
    "cool": "เย็น",
    "hot": "ร้อน",
    "open": "เปลวไฟ",
    "grill": "ปิ้งย่าง",
    "boil": "ต้มน้ำ",
    "open_small": "หัวเตาแบบเปิด",
    "grill_small": "ตะแกรงสเตนเลส",
    "boil_small": "วงรองภาชนะ",
    "choose_top": "เลือกหัวเตา",
    "grill_lead": "เพิ่มตะแกรงยกขาสำหรับย่างข้าวโพด",
    "grill_end": "ใช้เตาใบเดิม ถอดเก็บตะแกรงเมื่อเตาเย็น",
    "boil_lead": "วางกาน้ำบนขารองสามจุด",
    "boil_end": "เว้นช่องใต้กาน้ำให้แก๊สร้อนไหลออกด้านข้าง",
    "open_desc": "ฝาช่องกลมเปิดให้เห็นห้องเผาไหม้และเปลวไฟ",
    "grill_desc": "ตะแกรงกลมถอดได้ มีขารองยกผิวย่างขึ้นเหนือปากเตา",
    "boil_desc": "วงแหวนพร้อมขารองสามจุดสำหรับวางกาน้ำหรือหม้อ",
    "grill_alt": "ภาพแนวคิดตะแกรงยกขาสำหรับย่างข้าวโพดบนเตาปี๊บ",
    "boil_alt": "ภาพจำลองเตา BIOBOX พร้อมวงรองและกาน้ำ",
    "part_grill_name": "ตะแกรงปิ้งย่าง",
    "part_grill_dim": "อุปกรณ์เสริมแบบถอดได้",
    "part_grill_desc": "ซี่สเตนเลสวางขนานกันเหนือช่องไฟ ขารองยกตะแกรงให้พ้นขอบฝาเตา",
    "part_boil_name": "วงรองภาชนะ",
    "part_boil_dim": "ขารอง 3 จุด",
    "part_boil_desc": "วงรองยกก้นภาชนะให้มีช่องว่างเหนือเปลวไฟ แก๊สร้อนจึงไหลออกทางด้านข้างได้",
    "why_extra": "เราแยกตะแกรงย่างกับขารองหม้อออกจากตัวเตา แต่ละบ้านจึงเลือกทำเฉพาะชิ้นที่ใช้ และเปลี่ยนเฉพาะชิ้นที่สึกได้",
    "why_tag": "โจทย์ของชุมชน",
    "size_note": "หากปากถังเสมอฝา จะเหลือใต้ถังราว 7 ซม. ขณะที่แบบให้ช่องลมสูง 8–10 ซม. จึงต้องตรวจระยะซ้อนและจุดยึดก่อนตัดจริง",
    "diagram_title": "ไฟเริ่มข้างบน แล้วเกิดอะไรขึ้น",
    "diagram_tag": "แบบจำลองเตาจุดบน ลมไหลขึ้น",
    "diagram_explain": "ในเตาแบบจุดบนและลมไหลขึ้น (TLUD) แนวที่ไม้กำลังสลายตัวค่อย ๆ เลื่อนลง เหนือแนวนี้เป็นถ่าน ด้านล่างยังเป็นไม้ ส่วนแก๊สจากไม้เคลื่อนขึ้นไปหาอากาศที่ปากเตา",
    "diagram_limit": "ภาพนี้อธิบายหลักการ การไหลผ่านรูแต่ละแถวขึ้นกับแรงดึงอากาศ ระดับไม้ และช่องว่างระหว่างชิ้นไม้ ยังไม่มีผลวัดยืนยันการไหลในเตาใบนี้",
    "diagram_alt": "ภาพตัดขวางเตาปี๊บ ลมเข้าทางฐานและรูข้างถัง แก๊สไม้ลอยขึ้น ส่วนแนวไม้สลายตัวเคลื่อนลง",
    "key_air": "ลมเข้า",
    "key_gas": "แก๊สจากไม้",
    "key_front": "แนวไม้สลายตัว",
    "key_wood": "ไม้แห้ง",
    "key_char": "ถ่าน",
    "start_burn": "เริ่มจุด",
    "late_burn": "ช่วงท้าย",
    "sim_label": "เลื่อนดูช่วงการเผาไหม้",
    "play": "เล่นภาพจำลอง",
    "pause": "หยุดภาพจำลอง",
    "refs": "อ่านแหล่งอ้างอิง",
    "safe_title": "ก่อนนำไปใช้จริง",
    "safe_desc": "ทดลองเฉพาะกลางแจ้ง ห่างจากบ้าน เต็นท์ และวัสดุติดไฟ ควันไม้มีคาร์บอนมอนอกไซด์ที่มองไม่เห็นและไม่มีกลิ่น ให้ช่างตรวจโลหะ สารเคลือบ ขอบคม และความมั่นคงของขารอง หลีกเลี่ยงภาชนะที่เคยใส่สารเคมี เชื้อเพลิง หรือไม่ทราบประวัติ",
    "concept_note": "ภาพจำลองด้านหน้าอ้างอิงขนาดจากแบบของกลุ่ม",
    "cost_title": "ต้นทุนต่อใบ",
    "cost_note": "หน่วยเป็นบาท ตัวเลขเริ่มต้นเป็นตัวอย่างสำหรับลองคำนวณ ยังไม่มีราคาขายหรือใบเสนอราคาจริง",
    "tin": "ปี๊บโลหะพร้อมฝา",
    "drum": "ถังกลมทนความร้อน",
    "fittings": "ตะแกรงรองไม้และตัวยึด",
    "labor": "ค่าแรงช่างต่อใบ",
    "misc": "ค่าใช้จ่ายอื่นต่อใบ",
    "addons": "อุปกรณ์เสริมที่เลือก",
    "grill_cost": "ตะแกรงปิ้งย่าง",
    "pot_cost": "ขารองหม้อ",
    "quantity": "จำนวนเตา",
    "cost_base": "ตัวเตาและค่าแรง",
    "cost_total": "รวมต่อใบ",
    "cost_all": "งบรวมทั้งกลุ่ม",
    "labor_total": "ค่าแรงช่างรวมในงบ",
    "reset_cost": "คืนค่าตัวอย่าง",
    "cost_error": "กรุณากรอกจำนวนเงินตั้งแต่ 0 ถึง 99,999 บาท และจำนวนเตา 1–500 ใบ",
    "cost_print": "พิมพ์ใบต้นทุน",
    "cost_rule": "รวมค่าวัสดุ ค่าแรง ค่าใช้จ่ายอื่น และอุปกรณ์ที่เลือก แล้วคูณด้วยจำนวนเตา",
    "compare_view": "เปรียบเทียบ",
    "height_case": "33 ซม.",
    "width_case": "24 ซม.",
    "height_drum": "26 ซม.",
    "width_drum": "Ø 19.6 ซม.",
    "show_dims": "แสดงขนาด",
    "enlarge_section": "ขยายภาพตัดขวาง",
    "exterior_pct": "ภายนอก",
    "section_pct": "ภายใน"
  },
  "en": {
    "nav_home": "Home",
    "nav_exploded": "3D model",
    "nav_impact": "Community costs",
    "nav_order": "Our team",
    "cta_explore3d": "Explore in 3D",
    "cta_present": "Present",
    "cta_impact": "Estimate the cost",
    "exp_title": "Explore the 3D stove",
    "exp_sub": "Drag to rotate, pinch to zoom or select a part for details.",
    "btn_present_mode": "Start presentation",
    "btn_exit_present": "Exit",
    "ctrl_render_mode": "View",
    "mode_std": "Metal",
    "mode_thermal": "Thermal",
    "mode_blueprint": "Blueprint",
    "ctrl_explode": "Part separation",
    "btn_assembled": "Assembled",
    "btn_exploded": "Exploded",
    "btn_cutaway": "Cutaway",
    "ctrl_flame": "Flame level",
    "flame_off": "Off",
    "flame_med": "Medium",
    "flame_turbo": "High",
    "ctrl_sim": "Options",
    "toggle_cutaway": "Cutaway",
    "toggle_airflow": "Airflow",
    "toggle_pins": "Part markers",
    "toggle_rotate": "Auto-rotate",
    "btn_reset_cam": "Reset view",
    "ctrl_assembly": "Assembly",
    "step1_btn": "1. Separate",
    "step2_btn": "2. Drop-In",
    "step3_btn": "3. Ignite",
    "inspector_title": "Part details",
    "part_outer_name": "Outer tin",
    "part_outer_dim": "24 × 24 × 33 cm",
    "part_outer_desc": "The square tin forms the shell. A gap around the round chamber carries air upwards.",
    "part_inner_name": "Perforated drum",
    "part_inner_dim": "Ø 19.6 × ~26 cm",
    "part_inner_desc": "Fuel goes in this drum and is lit at the top. Rows of holes connect the air gap to both the fuel bed and the space where wood gas burns.",
    "part_lid_name": "Top plate",
    "part_lid_dim": "Opening Ø 20 cm",
    "part_lid_desc": "The lid opening aligns with the drum. A flange or fasteners must support the load and leave an outlet for hot gases.",
    "part_intake_name": "Air intake",
    "part_intake_dim": "18–20 × 8–10 cm",
    "part_intake_desc": "This opening admits air under and around the drum. It stays clear, with the fuel in the drum above it.",
    "airflow_legend_cool": "Incoming air",
    "airflow_legend_hot": "Air warming around drum",
    "airflow_legend_burn": "Wood gas and flame",
    "ps1_k": "1 / 5   ·   Ai Ma Si Khon",
    "ps1_t": "A tin stove for households",
    "ps1_d": "We want families with dry garden trimmings to have another way to cook. We start with a local tin and parts a community workshop could make or repair.",
    "ps2_k": "2 / 5   ·   Structure",
    "ps2_t": "One tin and a drum",
    "ps2_d": "Fuel sits inside the drum with multiple rows of holes and is lit at the top. The rectangular front inlet stays clear for air.",
    "ps3_k": "3 / 5   ·   Airflow",
    "ps3_t": "How the holes connect the air paths",
    "ps3_d": "Air rises around the drum. Lower holes can feed the wood bed, while holes above it can admit warm air to mix with rising wood gas. These are proposed flow paths.",
    "ps4_k": "4 / 5   ·   Heat",
    "ps4_t": "The reaction zone moves down",
    "ps4_d": "In the top-lit model, gases rise and burn near the rim as the reaction zone moves down. The colours are illustrative. We have no measured temperatures for this stove.",
    "ps5_k": "5 / 5   ·   Accessories",
    "ps5_t": "Make only what you need",
    "ps5_d": "Families can choose a kettle stand or grill. The goal is to keep costs accessible and pay local makers. Both designs still need load and exhaust clearance tests.",
    "imp_eyebrow": "Social enterprise",
    "imp_h1": "What would one stove cost?",
    "imp_lead": "Enter quotes from local suppliers. Use zero for suitable materials already on hand, after checking them with a maker. Include a fair labour cost.",
    "canvas_title": "What stays in the community?",
    "canvas_sub": "A proposed pilot with households and local makers, developed by the project team.",
    "c1_t": "Start with households",
    "c1_d": "Ask households with outdoor cooking space and dry trimmings what they cook and what they spend on fuel per meal.",
    "c2_t": "Source parts nearby",
    "c2_d": "Find a tin with a known history. Check its condition and coatings, keep its existing shape to save fabrication work, and price each part separately.",
    "c3_t": "Pay local makers",
    "c3_d": "The proposed income comes from assembly and individual repairs. Show labour separately. A share of any surplus could subsidise repairs for low-budget households.",
    "c4_t": "Measure the outcome",
    "c4_d": "Compare equal water loads, fuel mass, time and cost with the existing stove. Smoke appearance alone cannot establish particulate or carbon monoxide emissions.",
    "ord_eyebrow": "Social enterprise team",
    "ord_h1": "Ai Ma Si Khon",
    "ord_lead": "We want a simple stove to give households another use for dry wood trimmings and to create paid work for local makers.",
    "team_banner_tag": "The BIOBOX project",
    "team_title": "Four roles, one project",
    "team_sub": "The project brings together design, conversations with users, costing and visual communication.",
    "m1_name": "Project planning",
    "m1_role": "Plan the social enterprise and coordinate the presentation.",
    "m2_name": "Stove design",
    "m2_role": "Design the perforated drum and plan airflow and load tests.",
    "m3_name": "Community research",
    "m3_role": "Interview households and collect local material and labour quotes.",
    "m4_name": "Digital design",
    "m4_role": "Build cutaways and a 3D model to explain the stove.",
    "footer_copy": "A social enterprise project by Ai Ma Si Khon",
    "nav_operation": "How it works",
    "cta_team": "Meet the team",
    "menu": "Menu",
    "language": "Language",
    "close": "Close",
    "home_spec_tag": "A social enterprise project",
    "headline_first": "Biomass",
    "headline_second": "stove",
    "home_lead": "A simple tin stove fuelled by dry twigs.",
    "home_lead_end": "Designed to be built and repaired locally.",
    "see_inside": "X-Ray view",
    "forest_alt": "Concept of a top-lit tin stove in an open yard",
    "cutaway_alt": "Front view of a 24 × 33 cm tin containing a perforated drum 19.6 cm across and about 26 cm tall.",
    "slider_label": "Slide to compare the exterior and the cutaway",
    "outside": "Exterior",
    "inside": "Cutaway",
    "principle": "How it works",
    "inside_title": "Why all the holes?",
    "inside_intro": "Drag to uncover the drum or select Cutaway for the whole view. Rows of holes connect the air gap to the chamber at different heights.",
    "step_air": "Wood in the drum, ignition at the top",
    "step_air_desc": "As hot gases rise out of the stove, fresh air is drawn through the rectangular inlet. It can move around the drum and through holes at the level of the fuel.",
    "step_heat": "What does hot wood release?",
    "step_heat_desc": "Heated wood decomposes, leaving char. With limited oxygen, combustible gases such as carbon monoxide and hydrogen can form. Hot gases rise above the wood.",
    "step_burn": "How air above the wood feeds a flame",
    "step_burn_desc": "Air warms as it passes the hot wall. Above the fuel it can mix with wood gas through the upper holes. With enough heat and a suitable mixture, this gas burns near the rim. The pot stand must leave room for exhaust.",
    "air_cta": "Follow the air in 3D",
    "plan_tag": "Construction and dimensions",
    "plan_title": "Lid, drum and tin",
    "plan_copy": "Dimensions come from the group’s drawing, including the drum with rows of holes. The proposed fuel grate, pot stand and grill still need to be tried on a physical prototype.",
    "download": "Download exploded view",
    "enlarge": "Enlarge the exploded view",
    "why_title": "Why a tin?",
    "why_desc": "Some families prune branches in their gardens and still pay for cooking fuel. A ready-shaped tin and a round insert give local makers a starting point for a stove that uses dry trimmings.",
    "prev": "Previous",
    "next": "Next",
    "thermal_label": "Illustrative heat map",
    "cool": "Cool",
    "hot": "Hot",
    "open": "Open flame",
    "grill": "Grill",
    "boil": "Boil",
    "open_small": "Open burner",
    "grill_small": "Stainless grate",
    "boil_small": "Pot support",
    "choose_top": "Choose a cooking top",
    "grill_lead": "Add a raised wire rack for roasting corn.",
    "grill_end": "Lift it off for storage once the stove is cool.",
    "boil_lead": "Three supports hold a kettle above the rim.",
    "boil_end": "The gap lets hot gases escape sideways.",
    "open_desc": "The open ring reveals the flame and combustion chamber.",
    "grill_desc": "A removable round grate sits on feet above the opening.",
    "boil_desc": "A ring with three supports holds a kettle or pot over the fire.",
    "grill_alt": "Concept of corn on a raised grill over the tin stove",
    "boil_alt": "BIOBOX concept with a kettle on a pot stand",
    "part_grill_name": "Grill grate",
    "part_grill_dim": "Removable accessory",
    "part_grill_desc": "Parallel stainless bars sit above the opening on short feet.",
    "part_boil_name": "Pot support",
    "part_boil_dim": "Three supports",
    "part_boil_desc": "The stand lifts the kettle above the opening so hot gases can flow out at the sides.",
    "why_extra": "The grill and pot stand are separate. Households can choose the part they need and replace it when it wears out.",
    "why_tag": "The community brief",
    "size_note": "With the rims flush, about 7 cm remains below the drum. The suggested inlet is 8–10 cm high. Check the overlap and support points before fabrication.",
    "diagram_title": "After ignition",
    "diagram_tag": "Top-lit updraft model",
    "diagram_explain": "In a top-lit updraft (TLUD) stove, the zone where wood decomposes moves down, leaving char above fresh wood. The released gases rise towards air near the rim.",
    "diagram_limit": "A model of the principle. Actual flow at each row depends on draft, fuel level and how tightly the pieces are packed. This stove’s flow has yet to be measured.",
    "diagram_alt": "Cutaway with air entering at the base and drum holes, wood gas rising and the reaction front moving down",
    "key_air": "Air in",
    "key_gas": "Wood gas",
    "key_front": "Reaction front",
    "key_wood": "Dry wood",
    "key_char": "Char",
    "start_burn": "Ignition",
    "late_burn": "Late stage",
    "sim_label": "Explore the burn stages",
    "play": "Play model",
    "pause": "Pause model",
    "refs": "Read the sources",
    "safe_title": "Before practical use",
    "safe_desc": "Test only outdoors away from homes, tents and combustible materials. Burning wood produces invisible, odourless carbon monoxide. Have a qualified maker check the metal, coatings, sharp edges and support stability. Avoid containers that held chemicals or fuel, or have an unknown history.",
    "concept_note": "Front elevation based on the group’s reference dimensions",
    "cost_title": "Cost per stove",
    "cost_note": "All amounts are in Thai baht. The starting values are examples for the calculator, with no confirmed prices or quotes.",
    "tin": "Tin and lid",
    "drum": "Heat-resistant drum",
    "fittings": "Fuel grate and fasteners",
    "labor": "Labour per stove",
    "misc": "Other costs per stove",
    "addons": "Selected accessories",
    "grill_cost": "Grill rack",
    "pot_cost": "Pot stand",
    "quantity": "Number of stoves",
    "cost_base": "Stove with labour",
    "cost_total": "Total per stove",
    "cost_all": "Group budget",
    "labor_total": "Labour included in budget",
    "reset_cost": "Restore examples",
    "cost_error": "Enter amounts from 0 to 99,999 baht and a whole number of stoves from 1 to 500.",
    "cost_print": "Print cost sheet",
    "cost_rule": "The budget multiplies materials, labour, other costs and selected extras per stove by the quantity.",
    "compare_view": "Compare",
    "height_case": "33 cm",
    "width_case": "24 cm",
    "height_drum": "26 cm",
    "width_drum": "Ø 19.6 cm",
    "show_dims": "Show dimensions",
    "enlarge_section": "Enlarge the section",
    "exterior_pct": "Exterior",
    "section_pct": "Interior"
  }
};

let language = 'th';
try { if (localStorage.getItem('biobox_lang') === 'en') language = 'en'; } catch {}
export const getLang = () => language;
export const translate = key => TRANSLATIONS[language][key] ?? key;

export function setLang(lang) {
  language = lang;
  try { localStorage.setItem('biobox_lang', lang); } catch {}
  applyTranslations();
  window.dispatchEvent(new CustomEvent('biobox:langchange', { detail: { lang } }));
}

function applyTranslations() {
  document.documentElement.lang = language;
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = translate(el.dataset.i18n));
  document.querySelectorAll('[data-label]').forEach(el => el.setAttribute('aria-label', translate(el.dataset.label)));
  document.querySelectorAll('[data-alt]').forEach(el => el.alt = translate(el.dataset.alt));
  document.querySelectorAll('[data-lang]').forEach(el => el.setAttribute('aria-pressed', el.dataset.lang === language));
  document.getElementById('current-lang').textContent = language.toUpperCase();
}

export function initNavigation(activePage) {
  const header = document.getElementById('site-header');
  const brand = '<a href="./" class="brand-logo"><img src="./favicon.svg" alt="" width="34" height="40">BIOBOX</a>';
  const links = [
    ['home', './'], ['operation', './#operation'], ['exploded', './exploded.html'],
    ['impact', './impact.html'], ['order', './order.html']
  ];
  const nav = links.map(([key, url]) =>
    `<a href="${url}" class="nav-link" data-key="${key}" data-i18n="nav_${key}"></a>`).join('');
  header.innerHTML = `
    <div class="nav-inner">
      ${brand}
      <nav class="nav-links" id="nav-links" data-label="menu">${nav}</nav>
      <div class="nav-actions">
        <div class="language">
          <button id="lang-toggle" data-label="language" aria-expanded="false" aria-controls="languages">
            ${icon('globe')}<span id="current-lang"></span>${icon('down')}
          </button>
          <div id="languages" hidden>
            <button data-lang="th" lang="th">ไทย</button>
            <button data-lang="en" lang="en">English</button>
          </div>
        </div>
        <a href="./exploded.html?present=1" class="present-btn" data-label="cta_present">${icon('present')}<span data-i18n="cta_present"></span></a>
        <button id="nav-toggle" data-label="menu" aria-controls="nav-links" aria-expanded="false">${icon('menu')}</button>
      </div>
    </div>`;
  document.getElementById('site-footer').innerHTML = `<div class="container footer-inner">${brand}<p class="footer-copy" data-i18n="footer_copy"></p></div>`;
  renderIcons();
  applyTranslations();
  initGlass();

  const menu = header.querySelector('#nav-toggle');
  const lang = header.querySelector('#lang-toggle');
  const choices = header.querySelector('#languages');
  function open(button) {
    menu.setAttribute('aria-expanded', button === menu);
    header.querySelector('nav').classList.toggle('open', button === menu);
    menu.innerHTML = icon(button === menu ? 'close' : 'menu');
    lang.setAttribute('aria-expanded', button === lang);
    choices.hidden = button !== lang;
  }
  for (const btn of [menu, lang]) btn.onclick = () => open(btn.ariaExpanded === 'true' ? null : btn);
  choices.querySelectorAll('button').forEach(btn => btn.onclick = () => {
    setLang(btn.dataset.lang);
    open(null);
    lang.focus();
  });
  document.addEventListener('click', event => {
    if ((!event.composedPath().includes(header) || event.target.closest('a')) && (menu.ariaExpanded === 'true' || lang.ariaExpanded === 'true')) open(null);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    for (const btn of [menu, lang]) if (btn.ariaExpanded === 'true') btn.focus();
    open(null);
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) open(null);
  });

  let selected;
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 30);
    const current = activePage === 'home' && document.getElementById('operation').getBoundingClientRect().top < innerHeight * .35 ? 'operation' : activePage;
    if (selected === current) return;
    selected = current;
    header.querySelector('[aria-current]')?.removeAttribute('aria-current');
    header.querySelector(`[data-key="${current}"]`).setAttribute('aria-current', 'page');
  }
  window.addEventListener('scroll', onScroll, {passive: true});
  onScroll();
}
