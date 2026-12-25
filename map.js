/* Adventure Bible Trail — whole-Bible era map (plan, not playable content).
   Genesis is playable (16 milestones in data.js). Every other book is
   upcoming: planned milestone counts are targets that Leroy's playtest
   gate can shrink or grow era by era. Anchors are the opening, hinge,
   and closing verses each book's trail will be built around. */
window.TRAIL_MAP={
 "totalPlanned": 484,
 "playable": 16,
 "eras": [
  {
   "name": "Genesis \u2014 Beginnings",
   "note": "Creation, fall, promise, and the patriarchs. Playable now.",
   "books": [
    {
     "name": "Genesis",
     "count": 16,
     "anchors": [
      "Genesis 1:1",
      "Genesis 15:6",
      "Genesis 50:20"
     ],
     "note": "Maker, promise, and God meaning it for good.",
     "status": "playable"
    }
   ]
  },
  {
   "name": "Exodus & Law",
   "note": "Out of Egypt, through the sea, to the mountain and the tabernacle.",
   "books": [
    {
     "name": "Exodus",
     "count": 14,
     "anchors": [
      "Exodus 3:14",
      "Exodus 12:13",
      "Exodus 40:34"
     ],
     "note": "Rescue, Passover, and God's glory dwelling with His people.",
     "status": "upcoming"
    },
    {
     "name": "Leviticus",
     "count": 8,
     "anchors": [
      "Leviticus 11:45",
      "Leviticus 17:11",
      "Leviticus 19:18"
     ],
     "note": "Holiness, sacrifice, and loving your neighbor.",
     "status": "upcoming"
    },
    {
     "name": "Numbers",
     "count": 10,
     "anchors": [
      "Numbers 6:24",
      "Numbers 14:18",
      "Numbers 21:9"
     ],
     "note": "Wilderness wandering, blessing, and looking up to live.",
     "status": "upcoming"
    },
    {
     "name": "Deuteronomy",
     "count": 10,
     "anchors": [
      "Deuteronomy 6:4",
      "Deuteronomy 8:3",
      "Deuteronomy 30:19"
     ],
     "note": "Remember, listen, and choose life.",
     "status": "upcoming"
    }
   ]
  },
  {
   "name": "Promised Land",
   "note": "Crossing over, hard battles, and grace in a small town.",
   "books": [
    {
     "name": "Joshua",
     "count": 10,
     "anchors": [
      "Joshua 1:9",
      "Joshua 6:20",
      "Joshua 24:15"
     ],
     "note": "Be strong and courageous; choose whom you will serve.",
     "status": "upcoming"
    },
    {
     "name": "Judges",
     "count": 9,
     "anchors": [
      "Judges 6:12",
      "Judges 16:28",
      "Judges 21:25"
     ],
     "note": "Cycles of rescue \u2014 and everyone doing what is right in his own eyes.",
     "status": "upcoming"
    },
    {
     "name": "Ruth",
     "count": 4,
     "anchors": [
      "Ruth 1:16",
      "Ruth 2:12",
      "Ruth 4:14"
     ],
     "note": "Loyalty, gleaning, and a redeemer in Bethlehem.",
     "status": "upcoming"
    }
   ]
  },
  {
   "name": "Kings & Chronicles",
   "note": "A kingdom rises, splits, and falls; God keeps His promise anyway.",
   "books": [
    {
     "name": "1 Samuel",
     "count": 10,
     "anchors": [
      "1 Samuel 3:10",
      "1 Samuel 16:7",
      "1 Samuel 17:47"
     ],
     "note": "God looks at the heart; the battle is the LORD's.",
     "status": "upcoming"
    },
    {
     "name": "2 Samuel",
     "count": 9,
     "anchors": [
      "2 Samuel 7:16",
      "2 Samuel 12:13",
      "2 Samuel 22:2"
     ],
     "note": "A throne promised forever, and a king who repents.",
     "status": "upcoming"
    },
    {
     "name": "1 Kings",
     "count": 10,
     "anchors": [
      "1 Kings 3:9",
      "1 Kings 18:39",
      "1 Kings 19:12"
     ],
     "note": "Wisdom, fire on Carmel, and a gentle whisper.",
     "status": "upcoming"
    },
    {
     "name": "2 Kings",
     "count": 10,
     "anchors": [
      "2 Kings 2:11",
      "2 Kings 6:16",
      "2 Kings 19:15"
     ],
     "note": "Chariots of fire and more with us than with them.",
     "status": "upcoming"
    },
    {
     "name": "1 Chronicles",
     "count": 8,
     "anchors": [
      "1 Chronicles 16:34",
      "1 Chronicles 22:19",
      "1 Chronicles 29:11"
     ],
     "note": "Give thanks; greatness and power belong to God.",
     "status": "upcoming"
    },
    {
     "name": "2 Chronicles",
     "count": 9,
     "anchors": [
      "2 Chronicles 7:14",
      "2 Chronicles 20:15",
      "2 Chronicles 36:23"
     ],
     "note": "Humble prayer, God's battle, and a door opened to go up.",
     "status": "upcoming"
    }
   ]
  },
  {
   "name": "Return & Rebuild",
   "note": "Home from exile: temple, walls, and courage in a foreign court.",
   "books": [
    {
     "name": "Ezra",
     "count": 6,
     "anchors": [
      "Ezra 1:3",
      "Ezra 7:10",
      "Ezra 10:4"
     ],
     "note": "Go up and rebuild; set your heart to study and do.",
     "status": "upcoming"
    },
    {
     "name": "Nehemiah",
     "count": 7,
     "anchors": [
      "Nehemiah 2:20",
      "Nehemiah 6:16",
      "Nehemiah 8:10"
     ],
     "note": "Walls rebuilt; the joy of the LORD is your strength.",
     "status": "upcoming"
    },
    {
     "name": "Esther",
     "count": 6,
     "anchors": [
      "Esther 4:14",
      "Esther 7:3",
      "Esther 9:22"
     ],
     "note": "For such a time as this.",
     "status": "upcoming"
    }
   ]
  },
  {
   "name": "Songs & Wisdom",
   "note": "Suffering, singing, and learning to live well.",
   "books": [
    {
     "name": "Job",
     "count": 10,
     "anchors": [
      "Job 1:21",
      "Job 19:25",
      "Job 42:5"
     ],
     "note": "Blessed be the name of the LORD; my Redeemer lives.",
     "status": "upcoming"
    },
    {
     "name": "Psalms",
     "count": 18,
     "anchors": [
      "Psalms 1:2",
      "Psalms 23:1",
      "Psalms 150:6"
     ],
     "note": "The LORD is my shepherd; let everything praise Him.",
     "status": "upcoming"
    },
    {
     "name": "Proverbs",
     "count": 10,
     "anchors": [
      "Proverbs 1:7",
      "Proverbs 3:5",
      "Proverbs 31:30"
     ],
     "note": "The fear of the LORD is the beginning of knowledge.",
     "status": "upcoming"
    },
    {
     "name": "Ecclesiastes",
     "count": 6,
     "anchors": [
      "Ecclesiastes 1:2",
      "Ecclesiastes 3:1",
      "Ecclesiastes 12:13"
     ],
     "note": "A time for everything; fear God and keep His commands.",
     "status": "upcoming"
    },
    {
     "name": "Song of Solomon",
     "count": 5,
     "anchors": [
      "Song of Solomon 1:2",
      "Song of Solomon 2:16",
      "Song of Solomon 8:7"
     ],
     "note": "Love many waters cannot quench.",
     "status": "upcoming"
    }
   ]
  },
  {
   "name": "Prophets",
   "note": "God speaks, warns, comforts \u2014 and promises a new heart.",
   "books": [
    {
     "name": "Isaiah",
     "count": 14,
     "anchors": [
      "Isaiah 6:8",
      "Isaiah 40:31",
      "Isaiah 53:5"
     ],
     "note": "Here I am, send me; wounded for our transgressions.",
     "status": "upcoming"
    },
    {
     "name": "Jeremiah",
     "count": 13,
     "anchors": [
      "Jeremiah 1:5",
      "Jeremiah 29:11",
      "Jeremiah 31:33"
     ],
     "note": "Plans to prosper; a new covenant written on hearts.",
     "status": "upcoming"
    },
    {
     "name": "Lamentations",
     "count": 5,
     "anchors": [
      "Lamentations 3:22",
      "Lamentations 3:23",
      "Lamentations 5:21"
     ],
     "note": "Great is Your faithfulness, even in ruins.",
     "status": "upcoming"
    },
    {
     "name": "Ezekiel",
     "count": 12,
     "anchors": [
      "Ezekiel 1:28",
      "Ezekiel 36:26",
      "Ezekiel 37:10"
     ],
     "note": "A new heart, and dry bones live.",
     "status": "upcoming"
    },
    {
     "name": "Daniel",
     "count": 8,
     "anchors": [
      "Daniel 3:17",
      "Daniel 6:22",
      "Daniel 12:3"
     ],
     "note": "God is able; shine like the stars.",
     "status": "upcoming"
    },
    {
     "name": "Hosea",
     "count": 6,
     "anchors": [
      "Hosea 6:6",
      "Hosea 11:1",
      "Hosea 14:4"
     ],
     "note": "Mercy, not sacrifice; God heals waywardness.",
     "status": "upcoming"
    },
    {
     "name": "Joel",
     "count": 4,
     "anchors": [
      "Joel 2:13",
      "Joel 2:28",
      "Joel 3:16"
     ],
     "note": "Return to the LORD; He pours out His Spirit.",
     "status": "upcoming"
    },
    {
     "name": "Amos",
     "count": 5,
     "anchors": [
      "Amos 5:24",
      "Amos 7:8",
      "Amos 9:11"
     ],
     "note": "Let justice roll like waters.",
     "status": "upcoming"
    },
    {
     "name": "Obadiah",
     "count": 3,
     "anchors": [
      "Obadiah 1:4",
      "Obadiah 1:15",
      "Obadiah 1:21"
     ],
     "note": "Pride falls; the kingdom will be the LORD's.",
     "status": "upcoming"
    },
    {
     "name": "Jonah",
     "count": 4,
     "anchors": [
      "Jonah 1:17",
      "Jonah 2:9",
      "Jonah 4:2"
     ],
     "note": "Salvation belongs to the LORD \u2014 even for Nineveh.",
     "status": "upcoming"
    },
    {
     "name": "Micah",
     "count": 5,
     "anchors": [
      "Micah 5:2",
      "Micah 6:8",
      "Micah 7:18"
     ],
     "note": "Do justice, love mercy, walk humbly.",
     "status": "upcoming"
    },
    {
     "name": "Nahum",
     "count": 3,
     "anchors": [
      "Nahum 1:3",
      "Nahum 1:7",
      "Nahum 1:15"
     ],
     "note": "The LORD is good, a stronghold in trouble.",
     "status": "upcoming"
    },
    {
     "name": "Habakkuk",
     "count": 4,
     "anchors": [
      "Habakkuk 1:5",
      "Habakkuk 2:4",
      "Habakkuk 3:18"
     ],
     "note": "The righteous live by faith; rejoice anyway.",
     "status": "upcoming"
    },
    {
     "name": "Zephaniah",
     "count": 4,
     "anchors": [
      "Zephaniah 2:3",
      "Zephaniah 3:9",
      "Zephaniah 3:17"
     ],
     "note": "He rejoices over you with singing.",
     "status": "upcoming"
    },
    {
     "name": "Haggai",
     "count": 3,
     "anchors": [
      "Haggai 1:8",
      "Haggai 2:9",
      "Haggai 2:23"
     ],
     "note": "Build the house; the latter glory will be greater.",
     "status": "upcoming"
    },
    {
     "name": "Zechariah",
     "count": 7,
     "anchors": [
      "Zechariah 4:6",
      "Zechariah 9:9",
      "Zechariah 14:9"
     ],
     "note": "Not by might; your King comes on a donkey.",
     "status": "upcoming"
    },
    {
     "name": "Malachi",
     "count": 4,
     "anchors": [
      "Malachi 1:11",
      "Malachi 3:10",
      "Malachi 4:2"
     ],
     "note": "The sun of righteousness rises with healing.",
     "status": "upcoming"
    }
   ]
  },
  {
   "name": "Jesus \u2014 a new heart unlocks",
   "note": "The King arrives. The journey turns from travel to transformation.",
   "books": [
    {
     "name": "Matthew",
     "count": 14,
     "anchors": [
      "Matthew 5:14",
      "Matthew 11:28",
      "Matthew 28:19"
     ],
     "note": "You are the light of the world; come to Me and rest.",
     "status": "upcoming"
    },
    {
     "name": "Mark",
     "count": 11,
     "anchors": [
      "Mark 1:15",
      "Mark 10:45",
      "Mark 16:6"
     ],
     "note": "Repent and believe; the Son of Man came to serve.",
     "status": "upcoming"
    },
    {
     "name": "Luke",
     "count": 14,
     "anchors": [
      "Luke 2:11",
      "Luke 15:7",
      "Luke 24:32"
     ],
     "note": "A Savior is born; joy over one who repents.",
     "status": "upcoming"
    },
    {
     "name": "John",
     "count": 12,
     "anchors": [
      "John 1:1",
      "John 3:16",
      "John 20:31"
     ],
     "note": "In the beginning was the Word; believe and have life.",
     "status": "upcoming"
    }
   ]
  },
  {
   "name": "Church & Letters",
   "note": "The Spirit sends the church; letters teach the new-heart life.",
   "books": [
    {
     "name": "Acts",
     "count": 14,
     "anchors": [
      "Acts 1:8",
      "Acts 2:38",
      "Acts 28:31"
     ],
     "note": "You will receive power and be My witnesses.",
     "status": "upcoming"
    },
    {
     "name": "Romans",
     "count": 9,
     "anchors": [
      "Romans 1:16",
      "Romans 8:28",
      "Romans 12:2"
     ],
     "note": "The gospel is God's power; be transformed.",
     "status": "upcoming"
    },
    {
     "name": "1 Corinthians",
     "count": 8,
     "anchors": [
      "1 Corinthians 1:18",
      "1 Corinthians 13:13",
      "1 Corinthians 15:20"
     ],
     "note": "Faith, hope, love; Christ raised, the firstfruits.",
     "status": "upcoming"
    },
    {
     "name": "2 Corinthians",
     "count": 6,
     "anchors": [
      "2 Corinthians 4:7",
      "2 Corinthians 5:17",
      "2 Corinthians 12:9"
     ],
     "note": "Treasure in jars of clay; a new creation.",
     "status": "upcoming"
    },
    {
     "name": "Galatians",
     "count": 5,
     "anchors": [
      "Galatians 2:20",
      "Galatians 5:22",
      "Galatians 6:9"
     ],
     "note": "Crucified with Christ; the fruit of the Spirit.",
     "status": "upcoming"
    },
    {
     "name": "Ephesians",
     "count": 5,
     "anchors": [
      "Ephesians 2:8",
      "Ephesians 3:20",
      "Ephesians 6:11"
     ],
     "note": "Saved by grace; put on the full armor.",
     "status": "upcoming"
    },
    {
     "name": "Philippians",
     "count": 4,
     "anchors": [
      "Philippians 1:6",
      "Philippians 2:5",
      "Philippians 4:13"
     ],
     "note": "He who began a good work will complete it.",
     "status": "upcoming"
    },
    {
     "name": "Colossians",
     "count": 4,
     "anchors": [
      "Colossians 1:16",
      "Colossians 2:9",
      "Colossians 3:23"
     ],
     "note": "All things created through Him; work heartily.",
     "status": "upcoming"
    },
    {
     "name": "1 Thessalonians",
     "count": 4,
     "anchors": [
      "1 Thessalonians 1:5",
      "1 Thessalonians 4:16",
      "1 Thessalonians 5:17"
     ],
     "note": "The Lord Himself will descend; pray without ceasing.",
     "status": "upcoming"
    },
    {
     "name": "2 Thessalonians",
     "count": 3,
     "anchors": [
      "2 Thessalonians 2:15",
      "2 Thessalonians 3:3",
      "2 Thessalonians 3:16"
     ],
     "note": "Stand firm; the Lord is faithful.",
     "status": "upcoming"
    },
    {
     "name": "1 Timothy",
     "count": 5,
     "anchors": [
      "1 Timothy 2:5",
      "1 Timothy 4:12",
      "1 Timothy 6:10"
     ],
     "note": "One mediator; set an example for believers.",
     "status": "upcoming"
    },
    {
     "name": "2 Timothy",
     "count": 4,
     "anchors": [
      "2 Timothy 1:7",
      "2 Timothy 3:16",
      "2 Timothy 4:7"
     ],
     "note": "God gave power, love, and self-control; finish the race.",
     "status": "upcoming"
    },
    {
     "name": "Titus",
     "count": 3,
     "anchors": [
      "Titus 1:2",
      "Titus 2:11",
      "Titus 3:5"
     ],
     "note": "Grace has appeared; saved by mercy, not works.",
     "status": "upcoming"
    },
    {
     "name": "Philemon",
     "count": 3,
     "anchors": [
      "Philemon 1:6",
      "Philemon 1:16",
      "Philemon 1:25"
     ],
     "note": "No longer a slave, but a beloved brother.",
     "status": "upcoming"
    },
    {
     "name": "Hebrews",
     "count": 8,
     "anchors": [
      "Hebrews 4:12",
      "Hebrews 11:1",
      "Hebrews 12:2"
     ],
     "note": "Faith is assurance; fix your eyes on Jesus.",
     "status": "upcoming"
    },
    {
     "name": "James",
     "count": 4,
     "anchors": [
      "James 1:5",
      "James 2:17",
      "James 5:16"
     ],
     "note": "Ask God for wisdom; faith without works is dead.",
     "status": "upcoming"
    },
    {
     "name": "1 Peter",
     "count": 5,
     "anchors": [
      "1 Peter 2:9",
      "1 Peter 3:15",
      "1 Peter 5:7"
     ],
     "note": "A chosen people; cast your anxiety on Him.",
     "status": "upcoming"
    },
    {
     "name": "2 Peter",
     "count": 4,
     "anchors": [
      "2 Peter 1:3",
      "2 Peter 3:9",
      "2 Peter 3:18"
     ],
     "note": "Grow in grace; He is patient toward you.",
     "status": "upcoming"
    },
    {
     "name": "1 John",
     "count": 5,
     "anchors": [
      "1 John 1:9",
      "1 John 4:19",
      "1 John 5:13"
     ],
     "note": "We love because He first loved us.",
     "status": "upcoming"
    },
    {
     "name": "2 John",
     "count": 3,
     "anchors": [
      "2 John 1:3",
      "2 John 1:6",
      "2 John 1:9"
     ],
     "note": "Walk in love; abide in the teaching.",
     "status": "upcoming"
    },
    {
     "name": "3 John",
     "count": 3,
     "anchors": [
      "3 John 1:2",
      "3 John 1:4",
      "3 John 1:11"
     ],
     "note": "No greater joy than children walking in truth.",
     "status": "upcoming"
    },
    {
     "name": "Jude",
     "count": 3,
     "anchors": [
      "Jude 1:3",
      "Jude 1:21",
      "Jude 1:24"
     ],
     "note": "Contend for the faith; He is able to keep you.",
     "status": "upcoming"
    }
   ]
  },
  {
   "name": "Revelation \u2014 journey turns inward",
   "note": "The Lamb wins. The trail ends where the city comes down.",
   "books": [
    {
     "name": "Revelation",
     "count": 12,
     "anchors": [
      "Revelation 1:8",
      "Revelation 21:4",
      "Revelation 22:20"
     ],
     "note": "Alpha and Omega; He will wipe every tear. Come, Lord Jesus!",
     "status": "upcoming"
    }
   ]
  }
 ]
};
