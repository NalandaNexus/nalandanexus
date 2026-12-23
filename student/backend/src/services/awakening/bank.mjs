import {weeklyForms,seasonWeek,SEASON_WEEKS} from './season.mjs';
export const realms = [
{ id:'english',name:'Language Grove',skill:'English',icon:'📜',badge:'Word Warrior',color:'#66d9bd',desc:'Restore the lost words',count:8},
{ id:'computer',name:'Digital Citadel',skill:'Computer',icon:'⚙️',badge:'Digital Explorer',color:'#69b9ff',desc:'Power up the ancient machine',count:8},
{ id:'cyber',name:'Cyber Fortress',skill:'Cyber',icon:'🛡️',badge:'Cyber Guardian',color:'#ff9a8a',desc:'Protect the gates from deception',count:8},
{ id:'logic',name:'Puzzle Peaks',skill:'Logical reasoning',icon:'💎',badge:'Logic Pathfinder',color:'#c7a4ff',desc:'Decode the mountain locks',count:6},
{ id:'analysis',name:'Mystery Archive',skill:'Analytical thinking',icon:'🔎',badge:'Mind Detective',color:'#f6ce79',desc:'Uncover the hidden truth',count:6},
{ id:'reflection',name:'Mirror Sanctuary',skill:'Learning preferences',icon:'🌙',badge:'Self Explorer',color:'#f5a8ce',desc:'Discover how you like to learn',count:4}
];
const bank=[];
function add(domain,items){items.forEach((x,i)=>bank.push({id:domain+'-'+(i+1),domain,tier:x[0],prompt:x[1],options:x[2],answer:x[3],hint:x[4],explanation:x[5]}))}
add('english',[
[1,'Introduce yourself to the gatekeeper.', ['Myself Aarav.','My name is Aarav.','I is Aarav.','My name are Aarav.'],1,'Find a complete sentence.','A singular subject takes “is”.'],
[1,'Choose the opposite of “ancient”.',['Old','Rare','Modern','Huge'],2,'Think about time.','Modern means recent or present-day.'],
[1,'The map says: “Turn left after the bridge.” What comes first?',['Turn left','Cross the bridge','Stop at a shop','Turn right'],1,'Read “after” carefully.','The bridge comes before the left turn.'],
[2,'A friend says, “I’m nervous about the presentation.” Which reply is most supportive?',['Just be quiet.','Everyone is better.','We can practise together.','Forget the presentation.'],2,'Acknowledge their concern.','Offering practice is constructive and considerate.'],
[2,'Complete the message: “She ___ her homework yesterday.”',['finish','finishes','will finish','finished'],3,'Yesterday is in the past.','Finished is the simple past tense.'],
[2,'Which message is clearest when asking your teacher for help?',['Help now','I don’t understand question 3. Could you explain it?','Everything is bad','Hello?'],1,'Name the specific problem.','A precise, polite request makes it easier to help.'],
[3,'Read: “Although the path was steep, Tara continued.” What does this imply?',['Tara turned back','The path was easy','Tara continued despite difficulty','Tara never walked'],2,'“Although” signals contrast.','The difficulty did not stop Tara.'],
[3,'Choose the sentence with the same meaning: “Unless it rains, we will play.”',['We play only if it rains','We will play if it does not rain','We never play','We will definitely play'],1,'Unless means except if.','Rain is the condition that prevents play.']
]);
add('computer',[
[1,'Which device stores your project even after power is switched off?',['RAM','Monitor','SSD','Keyboard'],2,'Think permanent storage.','An SSD retains saved files without power.'],
[1,'Which action creates another copy of a file?',['Rename','Delete','Copy and paste','Shut down'],2,'The original should still exist.','Copy and paste duplicates the file.'],
[1,'Which device lets you type text?',['Speaker','Keyboard','Printer','Projector'],1,'Look for the input device.','A keyboard is used to enter text.'],
[2,'Your internet is down. Which task can you usually still do?',['Read a saved offline document','Stream a live video','Send a new email immediately','Open an online-only page'],0,'Find the task with no network dependency.','Locally saved documents can be opened offline.'],
[2,'Which tool is best for calculating a class marks average?',['Paint app','Spreadsheet','Music player','Camera'],1,'Look for rows, columns and formulas.','A spreadsheet supports calculations and structured data.'],
[2,'A program stops responding, but other programs work. What is a reasonable first step?',['Erase all files','Restart the affected program','Replace the computer','Reset every password'],1,'Start with the smallest reversible action.','Restarting the affected app may resolve the issue.'],
[3,'You have report.docx, report.pdf and report.jpg. Which format best preserves a document layout for sharing?',['DOCX','JPG only','PDF','Neither'],2,'Think fixed document pages.','PDF is designed to preserve page layout.'],
[3,'A folder has 4 files of 250 MB each. About how much space do they occupy in total?',['100 MB','250 MB','1,000 MB','4,000 MB'],2,'Multiply file count by size.','4 × 250 MB = 1,000 MB.']
]);
add('cyber',[
[1,'A stranger offers ₹10,000 if you share your banking OTP. What do you do?',['Send OTP','Ignore and report','Send bank details instead','Forward to friends'],1,'An OTP is a private authentication code.','Never share OTPs with unsolicited contacts.'],
[1,'Which password practice is safer?',['Use your birthday','Use password123','Use a unique long passphrase','Share one password with friends'],2,'Length and uniqueness matter.','Unique long passwords reduce guessing and reuse risk.'],
[1,'A classmate asks you to post their photo. What should you do first?',['Post immediately','Ask for permission','Add their address','Tag strangers'],1,'Respect someone’s control over their image.','Consent should come before posting someone’s photo.'],
[2,'A message says your account will close unless you click a link. What is safest?',['Click quickly','Reply with password','Open the official app yourself to verify','Download its attachment'],2,'Verify independently instead of using the message link.','Use a trusted channel to check the claim.'],
[2,'Why turn on two-factor authentication?',['Makes screen brighter','Adds a second identity check','Deletes your files','Shares your account'],1,'Two factors are better than one.','An extra authentication factor helps protect accounts.'],
[2,'You are using a shared computer. What should you do before leaving?',['Stay signed in','Save all passwords','Sign out and close your session','Disable security'],2,'Think about the next person using it.','Signing out helps prevent unauthorized access.'],
[3,'An email appears to come from school but asks for payment to a new account. Which evidence matters most?',['It has a logo','It sounds urgent','School verifies it through a known contact','It uses colourful text'],2,'Appearances can be copied.','Independent verification is stronger than a logo or urgency.'],
[3,'A website has a lock icon. What does it establish?',['The site is always honest','The connection uses encryption','The site cannot contain scams','Every download is safe'],1,'Separate connection security from trustworthiness.','Encryption does not establish that the site itself is trustworthy.']
]);
add('logic',[
[1,'Unlock the rune: 3, 6, 9, 12, ?',['13','14','15','18'],2,'The increase stays constant.','Each step adds 3.'],
[1,'Which item does not belong?',['Apple','Mango','Banana','Carrot'],3,'Three items are commonly classified as fruits.','Carrot is a vegetable in ordinary food categories.'],
[2,'Every guardian has a badge. Mira is a guardian. What must be true?',['Mira teaches','Mira has a badge','Mira is oldest','Only Mira has a badge'],1,'Apply the rule to the individual.','All guardians have badges, including Mira.'],
[2,'Ravi is taller than Asha. Asha is taller than Dev. Who is shortest?',['Ravi','Asha','Dev','Cannot tell'],2,'Order them by height.','Ravi > Asha > Dev.'],
[3,'The lock reads 2, 6, 12, 20, 30. Differences increase by 2. Next?',['36','40','42','44'],2,'The next difference is 12.','30 + 12 = 42.'],
[3,'If the light is green, the gate opens. The gate did not open. What follows from the rule?',['The light was not green','The light was green','The gate is blue','All lights are off'],0,'If the condition were true, the gate would open.','The stated rule implies the light was not green.']
]);
add('analysis',[
[1,'Two clues disagree. Which is the best first step?',['Choose your favourite','Check the original sources','Ignore both forever','Ask the loudest person'],1,'Investigate the evidence.','Checking original sources helps resolve conflicts.'],
[1,'Three teams collected 8, 12 and 10 tokens. Which collected the most?',['Team 1','Team 2','Team 3','All equal'],1,'Compare the three amounts.','12 is the largest.'],
[2,'Three devices cannot open one site, but other sites work. What test is most useful?',['Delete files','Change passwords','Check the site from another network','Replace the devices'],2,'Separate website and local network causes.','Another network helps isolate the problem.'],
[2,'A post has a million likes. Is that sufficient evidence it is true?',['Yes, always','No, verify reliable sources','Yes, if shared by a friend','Only if it has a photo'],1,'Popularity and evidence are different.','Popular claims can be inaccurate.'],
[3,'A class scores 10, 20, 30 on a task. What is their mean?',['15','20','25','30'],1,'Add and divide by the number of scores.','(10+20+30)/3 = 20.'],
[3,'Students who practise more often tend to score higher. What can we conclude from this observation alone?',['Practice definitely caused every increase','Scores cause practice','There is an association, but cause is not established','Everyone scored the same'],2,'Association is not proof of cause.','Other factors may explain the association.']
]);
add('reflection',[
[0,'When a puzzle feels difficult, what would you usually do?',['Try a different approach','Ask for guidance','Look at an example','Take a break and return','Prefer not to say'],null,'','All approaches are valid.'],
[0,'How comfortable are you speaking English in a group?',['Very comfortable','Comfortable with preparation','Prefer a small group','Would like more practice','Prefer not to say'],null,'','This helps us offer suitable support.'],
[0,'How would you explore an unfamiliar app?',['Try its features','Watch a demonstration','Follow written instructions','Ask someone to show me','Prefer not to say'],null,'','Different ways of learning are welcome.'],
[0,'When you get something wrong, which support would help most?',['Explain why','Try a similar challenge','See a worked example','Discuss with a teacher','Prefer not to say'],null,'','Your preference can change over time.']
]);
export {bank};


// Calendar-based assignment leaves every legacy and current-week attempt intact.
// After 12 weeks the published forms cycle until the next season is added.
// Never modify released questions: recorded choices reference stable option indices.
export function formForWeek(week){
 const index=seasonWeek(week);
 return index===null?bank:weeklyForms[index%SEASON_WEEKS];
}
export function formInfo(week){
 const index=seasonWeek(week);
 return index===null?{season:0,form:0,cycle:0}:{season:1,form:index%SEASON_WEEKS+1,cycle:Math.floor(index/SEASON_WEEKS)+1};
}
const questionIndex=new Map([...bank,...weeklyForms.flat()].map(q=>[q.id,q]));
export const questionById=id=>questionIndex.get(id);
