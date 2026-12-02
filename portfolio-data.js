"use strict";

/**
 * Shared portfolio content, education history, activities, and weekly works seed data
 * for Jasada Kuesakul's Portfolio Dashboard.
 */
window.PORTFOLIO_DATA = {
  owner: {
    fullName: "นายเจษฎา เกื้อสกุล",
    shortName: "เจษฎา เกื้อสกุล",
    nickname: "แบงค์",
    age: 18,
    phoneDisplay: "099-4963974",
    phoneHref: "tel:+66994963974",
    email: "jasadakulsakul@gmail.com",
    school: "วิทยาลัยเทคนิคนครศรีธรรมราช",
    level: "ปวส.1",
    department: "เทคโนโลยีสารสนเทศ",
    goal: "เป้าหมายของผมคือการพัฒนาทักษะด้านกราฟิกดีไซน์ให้ดียิ่งขึ้น",
    greeting: "สวัสดีครับ!!",
    welcomePhoto: "welcome-photo.jpg",
    profilePhoto: "profile-sports-photo.jpg",
    headerBanner: "profile-header.png",
    address: {
      full: "206/1 หมู่4 ตำบล หินตก อำเภอ ร่อนพิบูลย์ จังหวัด นครศรีธรรมราช รหัสไปรษณีย์ 83500",
      lat: 8.231907,
      lng: 99.874652,
      chips: [
        { key: "บ้านเลขที่ / หมู่", val: "206/1 หมู่ 4" },
        { key: "ตำบล", val: "หินตก" },
        { key: "อำเภอ", val: "ร่อนพิบูลย์" },
        { key: "จังหวัด", val: "นครศรีธรรมราช" },
        { key: "รหัสไปรษณีย์", val: "83500" },
        { key: "พิกัดหมุดปัก (GPS)", val: "8.231907, 99.874652" }
      ]
    },
    socials: {
      facebook: "https://www.facebook.com/elzx.683364?locale=th_TH",
      instagram: "https://www.instagram.com/elzvxrq?vrfl=MTNldDZkaDlvZ2VpaA%3D%3D&utm_source=qr"
    }
  },

  skills: [
    { icon: "🎨", name: "ออกแบบกราฟิก", level: 92, tag: "Design" },
    { icon: "📊", name: "ทำสไลด์นำเสนอ", level: 90, tag: "Presentation" },
    { icon: "🎬", name: "ตัดต่อคลิป", level: 86, tag: "Video" },
    { icon: "💻", name: "ใช้งานคอมพิวเตอร์", level: 94, tag: "Systems" },
    { icon: "📄", name: "Microsoft Word", level: 88, tag: "Docs" },
    { icon: "📈", name: "Microsoft Excel", level: 82, tag: "Data" }
  ],

  hobbies: [
    { icon: "🏀", name: "เล่นบาสเกตบอล" },
    { icon: "⚽", name: "ดูบอล" },
    { icon: "🏀", name: "ดูบาสเกตบอล" },
    { icon: "📷", name: "ถ่ายภาพ" },
    { icon: "📹", name: "ถ่ายวิดีโอ" },
    { icon: "🐕", name: "เลี้ยงสุนัข" },
    { icon: "🎞️", name: "ตัดต่อคลิป" }
  ],

  education: [
    {
      years: "พ.ศ. 2554–2557",
      stage: "ระดับอนุบาล",
      detail: "อนุบาลปีที่ 1–3",
      school: "โรงเรียนศรีธรรมราชศึกษา",
      logo: "school-srithammarat-transparent.png",
      alt: "ตราโรงเรียนศรีธรรมราชศึกษา"
    },
    {
      years: "พ.ศ. 2557–2563",
      stage: "ระดับประถมศึกษา",
      detail: "ชั้นประถมศึกษาปีที่ 1–6",
      school: "โรงเรียนเทศบาลวัดเสมาเมือง",
      logo: "school-sema-transparent.png",
      alt: "ตราโรงเรียนเทศบาลวัดเสมาเมือง"
    },
    {
      years: "พ.ศ. 2563–2566",
      stage: "ระดับมัธยมศึกษาตอนต้น",
      detail: "ชั้นมัธยมศึกษาปีที่ 1–3",
      school: "โรงเรียนศรีธรรมราชศึกษา",
      logo: "school-srithammarat-transparent.png",
      alt: "ตราโรงเรียนศรีธรรมราชศึกษา"
    },
    {
      years: "พ.ศ. 2566–ปัจจุบัน",
      stage: "สายอาชีพ",
      detail: "ปวช. 1–3 และ ปวส. 1 · สาขาเทคโนโลยีสารสนเทศ",
      school: "วิทยาลัยเทคนิคนครศรีธรรมราช",
      logo: "college-technical-transparent.png",
      alt: "ตราวิทยาลัยเทคนิคนครศรีธรรมราช",
      isCurrent: true
    }
  ],

  activities: [
    {
      id: "internship",
      badge: "กิจกรรมที่ 1",
      title: "การฝึกงาน",
      subtitle: "ประสบการณ์ปฏิบัติงานจริง การจัดเตรียมสื่อและอุปกรณ์ไอที",
      photos: [
        { src: "imeges/0e994d42-08b2-4b6e-a2ad-7efe5d16d940.jpg", alt: "จัดเตรียมสถานที่และโต๊ะสำหรับกิจกรรม", caption: "จัดเตรียมสถานที่" },
        { src: "imeges/986a4414-e008-4e16-b487-7a729d3fd6b9.jpg", alt: "ตรวจสอบและปรับตั้งอุปกรณ์เครื่องเสียง", caption: "ดูแลอุปกรณ์เครื่องเสียง" },
        { src: "imeges/Black%20and%20White%20Simple%20Geometric%20Content%20Creator%20Student%20Portfolio%20(1).png", alt: "ใช้งานคอมพิวเตอร์เพื่อจัดทำสื่อ", caption: "จัดทำสื่อด้วยคอมพิวเตอร์" },
        { src: "imeges/Black%20and%20White%20Simple%20Geometric%20Content%20Creator%20Student%20Portfolio%20(4).png", alt: "ทดลองใช้งานอุปกรณ์ VR", caption: "ทดลองใช้งานอุปกรณ์ VR" },
        { src: "imeges/Black%20and%20White%20Simple%20Geometric%20Content%20Creator%20Student%20Portfolio%20(7).png", alt: "เรียนรู้การใช้งานเครื่องพิมพ์", caption: "เรียนรู้การใช้งานเครื่องพิมพ์" },
        { src: "imeges/Black%20and%20White%20Simple%20Geometric%20Content%20Creator%20Student%20Portfolio%20(9).png", alt: "จัดเตรียมอุปกรณ์ VR", caption: "จัดเตรียมอุปกรณ์ VR" }
      ]
    },
    {
      id: "game-project",
      badge: "กิจกรรมที่ 2",
      title: "โปรเจคจบ: สร้างเกม Building Computer Simulator",
      subtitle: "พัฒนาเกมจำลองการเลือกซื้อและประกอบคอมพิวเตอร์บนแพลตฟอร์ม Roblox",
      photos: [
        { src: "imeges/RobloxScreenShot20260213_082851448.png", alt: "หน้าเมนูหลักของเกม Building Computer Simulator", caption: "หน้าเมนูหลักของเกม" },
        { src: "imeges/RobloxScreenShot20260212_201653420.png", alt: "เมนูเลือกซื้อเคสคอมพิวเตอร์ในเกม", caption: "เมนูเลือกซื้อเคสคอมพิวเตอร์" },
        { src: "imeges/RobloxScreenShot20260212_201724716.png", alt: "หน้าร้านค้าเลือกซื้ออุปกรณ์คอมพิวเตอร์", caption: "เลือกร้านค้าและอุปกรณ์คอมพิวเตอร์" },
        { src: "imeges/RobloxScreenShot20260217_145738792.png", alt: "หยิบแรมเพื่อเตรียมนำไปประกอบคอมพิวเตอร์", caption: "หยิบแรมเพื่อประกอบคอมพิวเตอร์" },
        { src: "imeges/RobloxScreenShot20260217_145805997.png", alt: "ติดตั้งเมนบอร์ดลงในเคสคอมพิวเตอร์", caption: "ติดตั้งเมนบอร์ดลงในเคส" },
        { src: "imeges/RobloxScreenShot20260212_201909783.png", alt: "ประกอบเคสคอมพิวเตอร์พร้อมชิ้นส่วนภายใน", caption: "ประกอบชิ้นส่วนภายในเคส" },
        { src: "imeges/RobloxScreenShot20260212_201919901.png", alt: "วางเคสคอมพิวเตอร์เพื่อเตรียมประกอบ", caption: "เตรียมเคสสำหรับประกอบเครื่อง" },
        { src: "imeges/RobloxScreenShot20260217_182632253.png", alt: "คอมพิวเตอร์ที่ประกอบเสร็จแล้วในเกม", caption: "คอมพิวเตอร์หลังประกอบเสร็จ" }
      ]
    },
    {
      id: "sports-day",
      badge: "กิจกรรมที่ 3",
      title: "งานกีฬาสี",
      subtitle: "การทำงานเป็นทีมและสร้างความสัมพันธ์ผ่านการแข่งขันบาสเกตบอล",
      photos: [
        { src: "imeges/0c33e486-e36a-455c-91c2-0e9ce157c6e1.jpg", alt: "ร่วมถ่ายภาพกับเพื่อนร่วมทีมบาสเกตบอล", caption: "ร่วมสนุกกับทีมบาสเกตบอล" },
        { src: "imeges/2d457299-1713-4e19-9b52-1920831f4b9f.jpg", alt: "ถ่ายภาพร่วมกับทีมและถ้วยรางวัลในงานกีฬา", caption: "ถ่ายภาพร่วมกับทีมและถ้วยรางวัล" },
        { src: "imeges/887a5a4f-7e0c-445a-808f-bc8ec7f50674.jpg", alt: "ถ่ายภาพกับเพื่อนหลังการแข่งขันบาสเกตบอล", caption: "เก็บภาพความประทับใจหลังแข่งขัน" },
        { src: "imeges/8110b62d-cfd5-4099-81ad-1b5a685d5288.jpg", alt: "ภาพหมู่ทีมกีฬาสีในสนามบาสเกตบอล", caption: "ภาพหมู่ร่วมกับทีมกีฬาสี" }
      ]
    }
  ],

  weekInfo: {
    2: { number: 2, title: "การพัฒนาระบบสารสนเทศ", subtitle: "หน่วยการเรียนรู้ที่ 1 (SDLC ฉบับคนสร้างระบบ)" },
    3: { number: 3, title: "การออกแบบระบบ", subtitle: "หน่วยการเรียนรู้ที่ 3 (หลักการออกแบบระบบด้วย UML)" },
    4: { number: 4, title: "การวิเคราะห์และออกแบบเชิงวัตถุ", subtitle: "หน่วยการเรียนรู้ที่ 4 (OOAD & UML Cheat Sheet)" },
    5: { number: 5, title: "โมเดลที่ใช้ออกแบบเชิงวัตถุ", subtitle: "หน่วยการเรียนรู้ที่ 5 (Object Modeling)" }
  },

  seedWorks: [
    {
      id: "e5000000-0000-0000-0000-000000000001",
      title: "สรุปหน่วยการเรียนรู้ที่ 5: โมเดลที่ใช้ออกแบบเชิงวัตถุ (Object Modeling)",
      description: "สไลด์นำเสนอสรุปเนื้อหาหน่วยการเรียนรู้ที่ 5 เรื่องโมเดลที่ใช้ออกแบบเชิงวัตถุ (Object Modeling) ครอบคลุมส่วนขยายการสร้างแบบจำลองธุรกิจ, ภาษา OCL, การดำเนินการออกแบบและแผนภาพ ER, Use Case Modeling, แผนภาพลำดับ (Sequence Diagram), แผนภาพการทำงานร่วมกัน (Collaboration Diagram), สถาปัตยกรรมหลายชั้น, วิศวกรรมแบบไปกลับ, State Diagram, Component Diagram, การใช้เครื่องมือสร้างแบบจำลอง และนิยามศัพท์สำคัญ ทั้งหมด 10 หน้า [หน่วยการเรียนรู้ที่ 5]",
      work_date: "2026-11-26",
      image_path: "imeges/week5/slide-1.jpg",
      week: 5,
      slides: Array.from({ length: 10 }, (_, i) => `imeges/week5/slide-${i + 1}.jpg`)
    },
    {
      id: "e5000000-0000-0000-0000-000000000002",
      title: "ผังสรุปความรู้: โมเดลที่ใช้ออกแบบเชิงวัตถุ (Object Modeling Mind Map)",
      description: "[สัปดาห์ที่ 5] ผังสรุปสาระสำคัญหน่วยการเรียนรู้ที่ 5 เรื่องโมเดลที่ใช้ออกแบบเชิงวัตถุ (Object Modeling) แบ่งเป็น 4 ส่วนหลัก: 1. ภาพรวมและพื้นฐาน UML 2. โมเดลและส่วนขยาย (5.1) 3. การดำเนินการออกแบบ (5.2) และ 4. เครื่องมือสร้างแบบจำลอง (5.3)",
      work_date: "2026-11-26",
      image_path: "imeges/week5/work-mindmap.jpg",
      week: 5
    },
    {
      id: "e5000000-0000-0000-0000-000000000003",
      title: "แบบทดสอบหลังเรียน: หน่วยการเรียนรู้ที่ 5 (8 ข้อ)",
      description: "[สัปดาห์ที่ 5] แบบทดสอบหลังเรียน หน่วยการเรียนรู้ที่ 5 ตอนที่ 2 เรื่องโมเดลที่ใช้ออกแบบเชิงวัตถุ (Entity Relationship, แผนภาพสถานะ, UML State Diagram, OCL, แผนภาพกิจกรรม, การดำเนินการออกแบบ และการทดสอบข้อกำหนด) พร้อมเฉลยครบทั้ง 8 ข้อ",
      work_date: "2026-11-26",
      image_path: "imeges/week5/work-quiz.jpg",
      week: 5
    },
    {
      id: "e5000000-0000-0000-0000-000000000004",
      title: "แบบฝึกหัดท้ายบท: สรุปคำตอบหน่วยการเรียนรู้ที่ 5 เรื่อง โมเดลที่ใช้ออกแบบเชิงวัตถุ",
      description: "[สัปดาห์ที่ 5] แบบฝึกหัดหน่วยการเรียนรู้ที่ 5 ตอนที่ 1 สรุปตอบคำถาม 5 ข้อ: อธิบายส่วนขยายการสร้างแบบจำลองธุรกิจ, แผนภาพการตอบโต้, แผนภาพสถานะ, แผนภาพการสร้างแบบจำลองข้อมูลเชิงสัมพันธ์ และแผนภาพลำดับ",
      work_date: "2026-11-26",
      image_path: "imeges/week5/work-exercise.jpg",
      week: 5
    },
    {
      id: "d4000000-0000-0000-0000-000000000001",
      title: "คู่มือสรุป: การวิเคราะห์และออกแบบระบบเชิงวัตถุ (OOAD Cheat Sheet)",
      description: "สไลด์นำเสนอสรุปเนื้อหาการวิเคราะห์และออกแบบระบบเชิงวัตถุ (OOAD & UML Cheat Sheet) จบครบใน 10 หน้า สไตล์คลีนๆ ครอบคลุมการวิเคราะห์ความต้องการ (What) vs การออกแบบระบบ (How), 4 องค์ประกอบพื้นฐาน (Class, Object, Attribute, Method), 3 หัวใจสำคัญของ OOAD (Inheritance, Polymorphism, Encapsulation), การมองภาพรวมความสัมพันธ์ (Abstraction: Association, Aggregation, Generalization), Use Case Diagram, Class Diagram (- Private, + Public), Behavioral Diagrams, Component & Deployment และสรุปกระบวนการแบบ Iterative ทั้งหมด 10 หน้า [หน่วยการเรียนรู้ที่ 4]",
      work_date: "2026-11-19",
      image_path: "imeges/week4/slide-1.jpg",
      week: 4,
      slides: Array.from({ length: 10 }, (_, i) => `imeges/week4/slide-${i + 1}.jpg`)
    },
    {
      id: "d4000000-0000-0000-0000-000000000002",
      title: "ผังสรุปความรู้: การวิเคราะห์และออกแบบเชิงวัตถุ (OOAD Mind Map)",
      description: "[สัปดาห์ที่ 4] ผังสรุปสาระสำคัญหน่วยการเรียนรู้ที่ 4 เรื่องกระบวนการคิดวิเคราะห์และออกแบบเชิงวัตถุ (OOAD) ครอบคลุมความหมายและกระบวนการสำคัญ (Analysis, Design, Development, Testing), องค์ประกอบคลาสและวัตถุ, 3 เสาหลัก OOP, ความสัมพันธ์ 4 รูปแบบ (Classification, Association, Aggregation, Generalization) และ 5 ประโยชน์ของการออกแบบเชิงวัตถุ",
      work_date: "2026-11-19",
      image_path: "imeges/week4/work-mindmap.jpg",
      week: 4
    },
    {
      id: "d4000000-0000-0000-0000-000000000003",
      title: "แบบทดสอบหลังเรียน: หน่วยการเรียนรู้ที่ 4 (10 ข้อ)",
      description: "[สัปดาห์ที่ 4] แบบทดสอบวัดผลการเรียนรู้หลังเรียน หน่วยการเรียนรู้ที่ 4 เรื่องแนวคิดการเขียนโปรแกรมและการวิเคราะห์ออกแบบเชิงวัตถุ พร้อมเฉลยข้อสอบครบทั้ง 10 ข้อ",
      work_date: "2026-11-19",
      image_path: "imeges/week4/work-quiz.jpg",
      week: 4
    },
    {
      id: "d4000000-0000-0000-0000-000000000004",
      title: "แบบฝึกหัดท้ายบท: สรุปคำตอบหน่วยการเรียนรู้ที่ 4 เรื่อง กระบวนการคิดวิเคราะห์และออกแบบเชิงวัตถุ",
      description: "[สัปดาห์ที่ 4] แบบฝึกหัดหน่วยการเรียนรู้ที่ 4 สรุปตอบคำถาม 5 ข้อ: อธิบายกระบวนการคิดวิเคราะห์และออกแบบเชิงวัตถุ, ความหมายของการออกแบบเชิงวัตถุ, ตัวอย่างการสร้าง Class Student (Attributes, Operation), สัญลักษณ์การเข้าถึงสมาชิกในซับคลาส (+) และกระบวนการพัฒนาของ Abstraction (Data Abstraction & Behavior Abstraction)",
      work_date: "2026-11-19",
      image_path: "imeges/week4/work-exercise.jpg",
      week: 4
    },
    {
      id: "c3000000-0000-0000-0000-000000000001",
      title: "หลักการออกแบบระบบด้วย Unified Modeling Language (UML)",
      description: "สไลด์นำเสนอสรุปเนื้อหาหลักการออกแบบระบบด้วยภาษา UML (Unified Modeling Language) พิมพ์เขียวมาตรฐานระดับสากลแห่งวิศวกรรมซอฟต์แวร์ ครอบคลุม The UML Architecture (Things, Relationships, Diagrams), โครงสร้างแม่แบบ Class & Object Diagram, Interaction Models (Sequence & Collaboration), Process Workflow (Activity Diagram), วงจรชีวิต State Diagram, Physical Architecture (Component & Deployment) และ Master Matrix 9 ไดอะแกรมหลัก ทั้งหมด 11 หน้า [หน่วยการเรียนรู้ที่ 3]",
      work_date: "2026-11-12",
      image_path: "imeges/week3/slide-1.jpg",
      week: 3,
      slides: Array.from({ length: 11 }, (_, i) => `imeges/week3/slide-${i + 1}.jpg`)
    },
    {
      id: "c3000000-0000-0000-0000-000000000002",
      title: "ผังสรุปความรู้: การออกแบบระบบด้วยภาษา UML (UML Mind Map)",
      description: "[สัปดาห์ที่ 3] ผังสรุปสาระสำคัญหน่วยการเรียนรู้ที่ 3 เรื่องหลักการออกแบบระบบด้วย UML ครอบคลุมความหมายและประโยชน์ของ UML, 3 องค์ประกอบพื้นฐาน (Things, Relationships, Diagrams), แผนภาพด้านโครงสร้าง (Class, Object, Component, Deployment) และแผนภาพด้านพฤติกรรมและการโต้ตอบ (Use Case, Activity, Statechart, Sequence, Collaboration)",
      work_date: "2026-11-12",
      image_path: "imeges/week3/work-mindmap.jpg",
      week: 3
    },
    {
      id: "c3000000-0000-0000-0000-000000000003",
      title: "แบบทดสอบหลังเรียน: หน่วยการเรียนรู้ที่ 3 (10 ข้อ)",
      description: "[สัปดาห์ที่ 3] แบบทดสอบวัดผลการเรียนรู้หลังเรียน หน่วยการเรียนรู้ที่ 3 เรื่องหลักการออกแบบระบบด้วย UML พร้อมเฉลยและคิวอาร์โค้ดสแกนทำแบบทดสอบ ครอบคลุม 10 ข้อ",
      work_date: "2026-11-12",
      image_path: "imeges/week3/work-quiz.jpg",
      week: 3
    },
    {
      id: "c3000000-0000-0000-0000-000000000004",
      title: "แบบฝึกหัดท้ายบท: สรุปคำตอบหน่วยการเรียนรู้ที่ 3 เรื่อง หลักการออกแบบ",
      description: "[สัปดาห์ที่ 3] แบบฝึกหัดหน่วยการเรียนรู้ที่ 3 สรุปตอบคำถาม 5 ข้อ: อธิบายความหมายของ UML (Unified Modeling Language), องค์ประกอบ 3 ส่วนหลัก (สัญลักษณ์, ไดอะแกรม, แนวทางการใช้งาน), ไดอะแกรม 14 ประเภท, ความหมาย Use Case Diagram และหลักการทำงานของ Sequence Diagram",
      work_date: "2026-11-12",
      image_path: "imeges/week3/work-exercise.jpg",
      week: 3
    },
    {
      id: "a1000000-0000-0000-0000-000000000001",
      title: "The Creator's Playbook: ถอดรหัส SDLC",
      description: "สไลด์นำเสนอสรุปเนื้อหาการวิเคราะห์และพัฒนาระบบ SDLC ฉบับคนสร้างระบบ ครอบคลุม 7 ขั้นตอนหลักและ Phase Impact Matrix [Module 01]",
      work_date: "2026-10-29",
      image_path: "imeges/week2/slide-1.jpg",
      week: 2,
      slides: Array.from({ length: 13 }, (_, i) => `imeges/week2/slide-${i + 1}.jpg`)
    },
    {
      id: "b2000000-0000-0000-0000-000000000001",
      title: "ผังสรุปความรู้: การพัฒนาระบบสารสนเทศ (SDLC Mind Map)",
      description: "[สัปดาห์ที่ 2] สรุปสาระสำคัญการพัฒนาระบบสารสนเทศ ครอบคลุมความหมาย ประโยชน์ และ 7 ขั้นตอน SDLC",
      work_date: "2026-10-29",
      image_path: "imeges/week2/work-mindmap.png",
      week: 2
    },
    {
      id: "b2000000-0000-0000-0000-000000000002",
      title: "แบบทดสอบหลังเรียน: หน่วยการเรียนรู้ที่ 1 (10 ข้อ)",
      description: "[สัปดาห์ที่ 2] แบบทดสอบวัดผลการเรียนรู้หลังเรียน หน่วยการเรียนรู้ที่ 1 การพัฒนาระบบสารสนเทศ พร้อมเฉลย 10 ข้อ",
      work_date: "2026-10-29",
      image_path: "imeges/week2/work-quiz.jpg",
      week: 2
    },
    {
      id: "b2000000-0000-0000-0000-000000000003",
      title: "แบบฝึกหัดท้ายบท: สรุปคำตอบหน่วยการเรียนรู้ที่ 1",
      description: "[สัปดาห์ที่ 2] แบบฝึกหัดสรุปคำตอบ หน่วยการเรียนรู้ที่ 1 กระบวนการวิเคราะห์และขั้นตอนการดูแลรักษาระบบ",
      work_date: "2026-10-29",
      image_path: "imeges/week2/work-exercise.jpg",
      week: 2
    }
  ]
};
