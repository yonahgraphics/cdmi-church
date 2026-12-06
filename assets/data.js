/* Prayer Conference 2026, in Uganda time (EAT, UTC+3).
   Once it ends, anything marked data-event hides itself and anything marked
   data-event-after shows instead, so the site tidies up on its own. */
window.CDMI_EVENT = {
  start: Date.parse("2026-12-07T08:00:00+03:00"), // Mon 7 Dec, 8:00am
  end: Date.parse("2026-12-12T00:00:00+03:00")    // end of Fri 11 Dec
};
if (Date.now() >= window.CDMI_EVENT.end) document.documentElement.classList.add("event-over");

/* CDMI departments, ministries and signature events.
   Edit the text here; the page renders cards, the detail drawer and the events list from it. */
window.CDMI_DEPARTMENTS = [
  {
    id: "pastoral", name: "Pastoral Team", img: "assets/img/live-htXE3SCGm0U.jpg",
    tagline: "We walk with you through every season.",
    text: [
      "Our pastors preach, counsel and mentor, and they keep every ministry at CDMI rooted in the Word and in prayer.",
      "Celebrating something? Going through something? Talk to us. We would love to pray with you."
    ],
    programmes: [
      ["Annual December Prayer Conference", "We close the year together in fasting, intercession and worship, and set the tone for the year ahead."],
      ["Prayer School", "Practical training in how to pray with faith, authority and consistency."],
      ["War Room Experience", "Focused seasons of strategic prayer for families, the church, Uganda and the nations."],
      ["Baptism", "Water baptism is your public step of faith. Our pastors lead it and celebrate it with you."]
    ]
  },
  {
    id: "admin", name: "Administration", img: "assets/img/admin.jpg",
    tagline: "The team that keeps it all running.",
    text: [
      "Communications, resources, scheduling and systems. Administration makes sure every service, event and programme happens well.",
      "Good at organising and solving problems? We need you on this team."
    ],
    programmes: []
  },
  {
    id: "men", name: "Men’s Ministry", img: "assets/img/live-4oMZBjtEei0.jpg",
    tagline: "Men growing in faith, together.",
    text: [
      "A brotherhood built on prayer, honesty and accountability. We study the Word, mentor one another and serve our community.",
      "Strong men make strong homes. Wherever you are in your faith, there is a seat for you."
    ],
    programmes: [
      ["Men’s Conference", "Our yearly gathering of worship, teaching and real conversation, built to send men home ready to lead."],
      ["High Value Men", "A year-round programme that invests in your character, vision and skills."]
    ]
  },
  {
    id: "women", name: "Women’s Ministry", img: "assets/img/yt-n896xRjB2Ww.jpg",
    tagline: "Know who you are in Christ.",
    text: [
      "A community of women growing together through Bible study, prayer circles and discipleship.",
      "We make room for your strengths and your struggles, and we help you step into everything God has for you."
    ],
    programmes: [
      ["Women’s Conference", "Our yearly gathering for women of every generation: teaching, worship, healing and fellowship."],
      ["Pastors’ Wives Conference", "Time set apart to refresh and encourage women serving alongside pastors."]
    ]
  },
  {
    id: "marrieds", name: "Marrieds Ministry", img: "assets/img/marrieds.jpg",
    tagline: "Stronger marriages. Godly homes.",
    text: [
      "Couples’ fellowships, enrichment workshops and practical teaching for every stage of marriage, from newlyweds to decades in.",
      "Your marriage matters to God. Grow it with other couples who get it."
    ],
    programmes: [
      ["Marrieds Meetings & Retreats", "Regular meetups and getaways to connect, pray, talk honestly and have fun together."],
      ["Parenting Sessions", "Real help on discipline, communication, faith at home and raising kids in a digital world."]
    ]
  },
  {
    id: "youth", name: "Youth Ministry", img: "assets/img/camp-worship.jpg",
    tagline: "Ages 13 to 30. The church of today.",
    text: [
      "Worship nights, discipleship, leadership training and outreach for young people ready to live on purpose.",
      "Bring your questions. You belong here."
    ],
    programmes: [
      ["Addicted to Jesus Youth Camp", "A multi-day camp built for real encounters with God, away from the usual routine."],
      ["Youth Sundays", "Young people lead the worship, the prayers and the preaching."],
      ["Bridging the Generational Gap", "Older and younger members in honest conversation. Every generation learns from the other."],
      ["Destiny Altar", "Regular moments to give your future to God and receive prayer for what is next."]
    ]
  },
  {
    id: "children", name: "Children’s Ministry", img: "assets/img/children.jpg",
    tagline: "Big faith starts early.",
    text: [
      "A safe, joyful space for kids from birth to 12. Bible stories, worship, creative activities and prayer, led by trained teachers.",
      "We partner with parents, because faith grows best when home and church work together."
    ],
    programmes: []
  },
  {
    id: "worship", name: "Worship Ministry", img: "assets/img/live-lYVuG-ulbSM.jpg",
    tagline: "Leading the church into God’s presence.",
    text: [
      "Our singers, choirs and musicians lead worship at Sunday services, events and prayer gatherings. We aim for excellence, as an offering to God rather than a performance.",
      "Sing, play or lead? We would love to hear from you."
    ],
    programmes: [
      ["Hymn Experience", "An evening with the great hymns of the faith, sung together."],
      ["Ignite Worship Night", "A full night of high-energy, Spirit-led praise and worship."]
    ]
  },
  {
    id: "business", name: "Career & Business", img: "assets/img/business.jpg",
    tagline: "Your faith goes to work with you.",
    text: [
      "Mentorship, business training and networking for students, job-seekers, entrepreneurs and professionals.",
      "We cover money, ethics and leadership, and build careers and businesses that honour God."
    ],
    programmes: [
      ["Business & Career Altar", "Bring your work, your plans and your business before God in prayer."],
      ["Business Clinic", "Hands-on help with business plans, finances, branding and career moves."],
      ["Christian Discipleship Savings Scheme", "Build the habit of saving and wise stewardship, together."]
    ]
  },
  {
    id: "evangelism", name: "Evangelism & Charity", img: "assets/img/evangelism.jpg",
    tagline: "Taking the gospel outside the walls.",
    text: [
      "Street evangelism, community outreach, hospital and prison visits, and charity drives for people who need it most.",
      "You do not need to have it all figured out to serve. Bring a willing heart and come with us."
    ],
    programmes: []
  },
  {
    id: "school", name: "Discipleship School", img: "assets/img/classes.jpg",
    tagline: "Go deeper in the Word.",
    text: [
      "Structured, Bible-based classes in doctrine, prayer, leadership, Christian living and ministry skills.",
      "Every student is mentored and sent out to teach others what they have learned."
    ],
    programmes: [
      ["Foundation Classes", "Start here: salvation, God, the Holy Spirit, prayer, the Bible and the local church."],
      ["Discipleship Classes", "Move from knowing the truth to living it and sharing it."],
      ["Mentorship Classes", "Get paired with a mature believer who will walk with you."],
      ["Baptism Classes", "Understand what baptism means before you take the step."]
    ]
  },
  {
    id: "care", name: "Care-rings", img: "assets/img/carering-kololo.jpg",
    tagline: "No one walks alone here.",
    text: [
      "Care-rings are small groups across the church. Everyone is known by name, prayed for and supported when life gets hard.",
      "New to CDMI or looking for real connection? Start here."
    ],
    programmes: [
      ["Care-ring Sundays", "Sundays for meeting new people, welcoming visitors and checking on those we have missed."],
      ["Care-ring Fellowships", "Small groups in homes and around the city for worship, prayer and friendship."]
    ]
  }
];

window.CDMI_EVENTS = [
  { name: "Annual December Prayer Conference", by: "Pastoral Team", dept: "pastoral", img: "assets/img/prayer.jpg" },
  { name: "War Room Experience", by: "Pastoral Team", dept: "pastoral", img: "assets/img/live-htXE3SCGm0U.jpg" },
  { name: "Women’s Conference", by: "Women’s Ministry", dept: "women", img: "assets/img/yt-n896xRjB2Ww.jpg" },
  { name: "Pastors’ Wives Conference", by: "Women’s Ministry", dept: "women", img: "assets/img/women-fellowship.jpg" },
  { name: "Men’s Conference", by: "Men’s Ministry", dept: "men", img: "assets/img/live-4oMZBjtEei0.jpg" },
  { name: "Addicted to Jesus Youth Camp", by: "Youth Ministry", dept: "youth", img: "assets/img/camp-prayer.jpg" },
  { name: "Bridging the Generational Gap", by: "Youth Ministry", dept: "youth", img: "assets/img/generations.jpg" },
  { name: "Ignite Worship Night", by: "Worship Ministry", dept: "worship", img: "assets/img/live-yn3N_pPrTQM.jpg" },
  { name: "Hymn Experience", by: "Worship Ministry", dept: "worship", img: "assets/img/worship-guitar.jpg" },
  { name: "Marrieds Retreat", by: "Marrieds Ministry", dept: "marrieds", img: "assets/img/retreat.jpg" },
  { name: "Business Clinic", by: "Career & Business", dept: "business", img: "assets/img/business.jpg" }
];

/* Locations. Add a new branch here and it appears in the menu, the home page
   rotator and the Locations page. Leave `times` empty if not confirmed yet. */
/* Contact numbers (from the Prayer Conference 2026 flyer). */
window.CDMI_PHONES = ["+256 772 419 501", "+256 704 409 126", "+256 767 609 118"];
/* WhatsApp chat button (bottom right of every page). Digits only, with country code. */
window.CDMI_WHATSAPP = "256767609118";
window.CDMI_EMAIL = "admin@cdmichurch.org";

/* The CDMI Family: every branch, in alphabetical order, then online.
   A new entry shows up in the menu, the home rotator, the footer and the CDMI Family page. */
window.CDMI_LOCATIONS = [
  {
    id: "kololo", name: "Kololo", label: "Branch",
    area: "Kampala",
    address: "Plot 3A/3 Hesketh Bell Road, Kololo, Kampala",
    img: "assets/img/live-lYVuG-ulbSM.jpg",
    times: [["First service", "Sunday 8:00am to 10:00am"], ["Second service", "Sunday 10:00am to 1:00pm"]],
    directions: "https://www.google.com/maps/search/?api=1&query=CDMI+Church+Kololo+Hesketh+Bell+Road+Kampala"
  },
  {
    id: "mulawa", name: "Mulawa", label: "Branch",
    area: "Kira",
    address: "Mulawa, Kira, near Kawuku and Bulindo Road",
    img: "assets/img/branch-mulawa.jpg",
    times: [],
    directions: "https://www.google.com/maps/search/?api=1&query=CDMI+Church+Mulawa+Kira+Uganda"
  },
  {
    id: "namungoona", name: "Namungoona", label: "Branch",
    area: "Kampala",
    address: "Namungoona, Kampala (plus code 8GRV+J6J)",
    img: "assets/img/branch-namungoona.jpg",
    times: [["Sunday service", "Sunday 8:00am to 10:00am"]],
    phone: "+256 776 502 625",
    directions: "https://www.google.com/maps/search/?api=1&query=8GRV%2BJ6J+Namungoona+Kampala"
  },
  {
    id: "online", name: "Online", label: "Live stream",
    area: "YouTube",
    address: "Watch Sunday services live on the CDMI YouTube channel.",
    img: "assets/img/yt-2GweiW5qXbk.jpg",
    times: [["Live", "Sunday services and Lunch Hour Fellowship"]],
    link: "https://www.youtube.com/@MichaelKimuli/streams"
  }
];
