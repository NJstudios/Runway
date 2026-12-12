const baseSeason='Summer 2027', tags=['Mechanical engineering','Automotive','Manufacturing','Software','Startups']
const statusList=['Saved','Applied','Assessment','Interview','Offer','Accepted','Rejected','Closed','Withdrawn']
const verified='Verified employer posting',unverified='Unverified',unk='Unknown',checked='2026-12-12'
const seed={seasons:[baseSeason],jobs:[],
events:[
["SB Hacks XIII","Isla Vista","CA",34.414,-119.848,"2027-01-09","2027-01-10","","Jan 3, 11:59 PM PT","https://sbhacks.com/","https://storke.sbhacks.com/","Build a software or hardware project in 24 hours at UC Santa Barbara.","2027-01-03"],
["DataHacks","San Diego","CA",32.88,-117.236,"2027-01-16","2027-01-17","Sat 8 AM – Sun 6 PM PT","Dec 21, 11:59 PM PT","https://datahacks.ds3ucsd.com/","","Explore biotech, finance, entertainment or social good with data and hardware at UC San Diego.","2026-12-21"],
["BoilerMake XIV","West Lafayette","IN",40.425,-86.918,"2027-01-22","2027-01-24","","Unknown","https://boilermake.org/","https://apply.boilermake.org/","Purdue hosts a 36-hour hardware and software build. Travel is self-funded."],
["HoyaHacks","Washington","DC",38.907,-77.073,"2027-01-22","2027-01-24","","Open","https://hoyahacks.georgetown.domains/","https://docs.google.com/forms/d/e/1FAIpQLSeNXc4PDaqqSCyUtw2IgmQHfqJkP1dzmEIS2IK9UFl7gqd8GQ/viewform","Join student teams at Georgetown University for 36 hours of coding and project development."],
["TAMUhack","College Station","TX",30.612,-96.341,"2027-01-30","2027-01-31","","Unknown","https://th27.tamuhack.org/","","Texas A&M hosts a 24-hour build with a separate hardware track starting January 23."],
["HackBU","Vestal","NY",42.089,-75.967,"2027-01-30","2027-01-31","","Open","https://hackbu.org/","https://hackbu.org/register","Prototype a web app, mobile app or hardware project at Binghamton University. Beginners welcome."],
["PennApps XXVII","Philadelphia","PA",39.952,-75.193,"2027-02-05","2027-02-07","","Jan 6","https://pennapps.com/","https://pennapps.com/login","The University of Pennsylvania welcomes students from any major for a weekend of team projects.","2027-01-06"],
["SpartaHack 12","East Lansing","MI",42.726,-84.482,"2027-02-06","2027-02-07","","Open","https://www.spartahack.com/","https://www.spartahack.com/events/spartahack-12/apply","Build for 24 hours at Michigan State. Meet teammates on campus and request travel support."],
["TreeHacks","Stanford","CA",37.427,-122.17,"2027-02-12","2027-02-14","","Unknown","https://treehacks.com/","https://trunk.treehacks.com/","Stanford hosts a 36-hour hackathon with technical workshops and regional caps on travel funding."],
["Hacklytics","Atlanta","GA",33.777,-84.396,"2027-02-26","2027-02-28","Fri 5 PM check-in – Sun 4 PM ET","Jan 20","https://hacklytics.io/","https://datasciencegt.org/hackathons/hacklytics-digital-bloom","Georgia Tech’s 36-hour data science and AI competition at Klaus includes finance and sports analytics tracks.","2027-01-20"],
["HackIllinois","Urbana","IL",40.113,-88.225,"2027-02-26","2027-02-28","","Jan 29","https://hackillinois.org/","","UIUC offers an optional coding challenge for its advanced track. Participants must be 18 by the event. Priority deadline Jan 15.","2027-01-29"],
["Weber State AI Hackathon","Ogden","UT",41.191,-111.944,"2027-03-20","2027-03-20","","Not announced","https://hackathon.weber.edu/","","A one-day AI event at Weber State University. Join the organizer’s updates list for registration news."]
].map(([name,city,state,lat,lon,date,end,time,windowText,source,link,description,due],i)=>({name,city,state,lat,lon,date,end,time,windowText,source,link,description,due,id:'event'+i,checked}))}

