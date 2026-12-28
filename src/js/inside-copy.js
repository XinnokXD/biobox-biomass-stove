export const copy={
  th:{
    sim:'ภาพจำลอง',reset:'คืนมุมกล้อง',
    names:['โครงสร้าง','จุดไฟ','ทางลม','ชั้นไม้','ทดลอง'],
    titles:['ปี๊บหนึ่งใบ ถังหนึ่งใบ','จุดไฟจากด้านบน','ลมเดินทางอย่างไร','แก๊สลอยขึ้น แนวร้อนเลื่อนลง','ลองปรับเตา'],
    captions:[
      'ปี๊บเป็นผนังชั้นนอก ถังกลมเจาะรูแขวนอยู่ข้างใน ช่องว่างระหว่างผนังทั้งสองเป็นทางให้อากาศไหลขึ้น',
      'ใส่กิ่งไม้แห้งลงในถังกลม แล้วจุดที่ผิวกองไม้ ช่องสี่เหลี่ยมด้านล่างเปิดไว้รับอากาศ',
      'อากาศบางส่วนผ่านรูระดับกองไม้ อีกส่วนอาจอุ่นขึ้นระหว่างผนัง แล้วผ่านรูด้านบนไปผสมกับแก๊สไม้และช่วยให้ติดไฟ',
      'ความร้อนทำให้ไม้คายแก๊สและเหลือถ่านไว้ด้านบน เมื่อแนวร้อนเลื่อนลง ไม้แห้งชั้นถัดไปจึงเริ่มเปลี่ยนเป็นถ่าน'
    ],
    key:['อากาศเข้า','ลมอุ่น','แก๊สไม้','แนวร้อน'],
    flame:'เปลวไฟ',char:'ถ่าน',front:'แนวร้อน',wood:'ไม้แห้ง',
    parts:['ทางลม','ตัวปี๊บ','ถังกลม','แยกชิ้น','ปิ้งย่าง'],
    descriptions:[
      'ลองหรี่ช่องลมเพื่อดูทิศทางและความเร็วของเส้นลม แล้วเลื่อนระยะเผาเพื่อดูแนวร้อน',
      'ปี๊บกว้างและลึก 24 ซม. สูง 33 ซม. ช่องล่างรับอากาศเข้ามาใต้ถังกลม',
      'ถังกลม Ø 19.6 ซม. สูงราว 26 ซม. เลื่อนระยะเผาเพื่อดูชั้นไม้เปลี่ยนเป็นถ่าน',
      'ฝาปากกลม Ø 20 ซม. อยู่เหนือถังเจาะรู ใช้นิ้วลากเพื่อดูชิ้นส่วนรอบด้าน',
      'เลือกเมนูแล้วหมุนดูตะแกรง ขารองเว้นช่องให้แก๊สร้อนออกด้านข้าง'
    ],
    rotate:'ลากเพื่อหมุน • จีบนิ้วเพื่อซูม',air:'ช่องลม',burn:'ระยะเผา',seek:'เลื่อนฉาก',lab:'ทดลองปรับต้นแบบ',
    stages:['เริ่มต้น','ช่วงกลาง','ช่วงท้าย'],partsTitle:'เลือกส่วนที่จะสำรวจ',chapter:'เลือกฉาก',
    prev:'ฉากก่อนหน้า',next:'ฉากถัดไป',play:'เล่นต่อ',pause:'หยุดชั่วคราว',replay:'เล่นใหม่ตั้งแต่ต้น',
    exit:'กลับหน้าเดิม',full:'เต็มจอ',restore:'ออกจากเต็มจอ',lang:'Switch to English',close:'ปิด',
    notes:'เกี่ยวกับแบบจำลอง',sources:'อ่านหลักการเพิ่มเติม',
    facts:'ขนาดอ้างอิงจากแบบของกลุ่มอ้ายมาสี่คน เชื้อเพลิงอยู่ในถังกลมและจุดจากด้านบน ช่องล่างรับอากาศ',
    scope:'ภาพนี้อธิบายหลักการเตาจุดบนที่อากาศไหลขึ้น (TLUD) ถังต้นแบบเจาะรูหลายระดับ การแบ่งทางลมและการเผาแก๊สซ้ำจึงต้องทดสอบกับเตาจริง สี ความเร็ว ระยะเผา และเวลาในเรื่องเป็นภาพสาธิต',
    caution:'การเผาชีวมวลอาจเกิดคาร์บอนมอนอกไซด์ ควรทดลองกลางแจ้ง ห่างจากอาคารและสิ่งติดไฟ'
  },
  en:{
    sim:'Simulation',reset:'Reset camera',
    names:['Parts','Ignite','Flow','Layers','Explore'],
    titles:['One tin, one drum','Light the top','Follow the air','Gas rises, heat moves down','Take the controls'],
    captions:[
      'A perforated drum hangs inside a square tin. The gap between the two walls lets air travel upwards.',
      'Dry twigs go in the round drum. The fire starts at the top of the pile. The lower opening lets air in.',
      'Some air reaches the wood through lower holes. Air rising between the walls may warm up and mix with wood gas above the fuel, helping it burn.',
      'As wood heats, it releases gas and leaves char above the hot zone. The front moves down, reaching the next layer of dry fuel.'
    ],
    key:['Intake air','Warm air','Wood gas','Hot front'],
    flame:'Flame',char:'Char',front:'Hot front',wood:'Dry wood',
    parts:['Airflow','Tin','Drum','Parts','Grill'],
    descriptions:[
      'Narrow the inlet to slow the air trails. Move the burn slider to follow the hot front.',
      'The outer tin measures 24 × 24 × 33 cm. Air enters through the opening below the drum.',
      'The drum is 19.6 cm across and about 26 cm tall. Move the burn slider to see wood turn to char.',
      'The lid has a 20 cm opening above the drum. Drag to inspect the assembly from all sides.',
      'Choose a dish and turn the rack to see how its feet leave space for hot gases to escape.'
    ],
    rotate:'Drag to turn • Pinch to zoom',air:'Inlet',burn:'Burn stage',seek:'Film position',lab:'Interactive model',
    stages:['Early','Middle','Late'],partsTitle:'Inspect a part',chapter:'Select chapter',
    prev:'Previous chapter',next:'Next chapter',play:'Play',pause:'Pause',replay:'Replay from start',
    exit:'Go back',full:'Full screen',restore:'Exit full screen',lang:'เปลี่ยนเป็นภาษาไทย',close:'Close',
    notes:'About this model',sources:'Further reading',
    facts:'The team’s design uses a round drum, wood lit from above and a lower air intake. Dimensions follow the group’s concept drawing.',
    scope:'The model illustrates top-lit updraft (TLUD) principles. The prototype has holes at several heights. Actual airflow and secondary combustion require testing. Colours, speeds, burn stages and film time are illustrative.',
    caution:'Burning biomass can release carbon monoxide. Test outdoors, clear of buildings and flammable materials.'
  }
};
