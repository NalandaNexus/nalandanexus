// PRARAMBH season 1. Each column is a weekly parallel-form challenge.
// Correct answers are stored first here and deterministically rotated when published.
// Do not edit released forms in place: attempts store question IDs and choice indices.
export const SEASON_START='2026-12-28';
export const SEASON_WEEKS=12;
const names=['Isha','Kabir','Meera','Arjun','Diya','Rohan','Sana','Neel','Anaya','Vikram','Aditi','Zoya'];
const split=s=>s.split('|');
const rows=s=>s.trim().split('\n').map(line=>line.split('|'));
const q=(tier,prompt,correct,wrong,hint,explanation)=>({tier,prompt,options:[correct,...wrong],answer:0,hint,explanation});
const from=(tier,row,hint)=>q(tier,row[0],row[1],row.slice(2,5),hint,row[5]);
const antonyms=rows(`
empty|full|small|quiet|flat
early|late|quick|first|soon
smooth|rough|soft|clean|round
bright|dim|warm|clear|large
wide|narrow|tall|deep|long
brave|afraid|strong|kind|calm
honest|dishonest|polite|helpful|careful
loose|tight|light|short|open
arrive|depart|visit|enter|wait
accept|reject|collect|receive|invite
include|exclude|combine|add|join
increase|decrease|repeat|continue|improve`);
const instructions=rows(`
Pick up the key before opening the chest.|Pick up the key|Open the chest|Lock the chest|Leave the room
After reading the notice, enter the hall.|Read the notice|Enter the hall|Write a notice|Close the hall
Wash your hands before eating lunch.|Wash hands|Eat lunch|Pack lunch|Clear the table
Before sending the email, check its spelling.|Check spelling|Send email|Delete email|Print email
Once the bell rings, take your seat.|Wait for the bell|Take a seat|Ring another bell|Leave the room
Finish the drawing, then colour it.|Finish the drawing|Colour it|Cut the paper|Show the teacher
After finding the page, underline its title.|Find the page|Underline the title|Close the book|Rewrite the title
Put the lid on before shaking the bottle.|Put on the lid|Shake the bottle|Open the bottle|Pour the water
Save the file before closing the app.|Save the file|Close the app|Delete the file|Switch off the monitor
After collecting the forms, count them.|Collect the forms|Count the forms|Give them away|Print more
Read the question, then choose an answer.|Read the question|Choose an answer|Read the explanation|Skip the task
Before crossing the road, look both ways.|Look both ways|Cross the road|Run across|Stop in the middle`);
const support=rows(`
I made a mistake in class.|Mistakes happen. Let's work through it.|You always fail.|Don't speak again.|Nobody cares.
I don't understand this word.|Let's look up its meaning together.|You should already know.|Forget it forever.|Stop reading.
I'm scared to speak English.|We can start with one sentence together.|Never try speaking.|Your accent is terrible.|Everyone will laugh.
My project isn't working.|Let's check one step at a time.|Throw it away.|It's all your fault.|Hide it.
I need more time to read.|Take your time; we can practise.|Read faster or quit.|Don't ask for time.|Skip every page.
I missed the lesson.|I can help you find the notes.|Never come back.|That's your problem.|Ignore the course.
I got a low mark.|Let's see what you can improve.|You can't learn.|Marks never change.|Give up.
I'm confused by this instruction.|Let's read it together.|Just guess.|Don't ask questions.|You're wasting time.
I feel shy in the group.|You can start with a small role.|You must speak first.|Go away.|Nobody wants you.
I can't solve this puzzle yet.|Try one clue; I'll help if needed.|You're hopeless.|Stop thinking.|Copy my answer.
I forgot my presentation lines.|Let's practise with cue cards.|Don't present ever.|You're embarrassing.|Hide the cards.
I'm learning slowly.|Progress takes practice; keep going.|Only fast learners succeed.|Quit the class.|Don't try again.`);
const verbs=rows(`
visit|visited|visits|visiting
write|wrote|writes|writing
buy|bought|buys|buying
walk|walked|walks|walking
see|saw|sees|seeing
make|made|makes|making
send|sent|sends|sending
learn|learned|learns|learning
find|found|finds|finding
draw|drew|draws|drawing
bring|brought|brings|bringing
choose|chose|chooses|choosing`);
const objects=split('a new place|a short note|a notebook|to school|a bird|a drawing|an email|a new skill|a lost key|a picture|a book|a topic');
const contexts=split('the meaning of a word|question 5|the homework deadline|the login instructions|the spelling exercise|the first formula|the safety rule|the reading passage|the project steps|the quiz instructions|the presentation format|the revision notes');
const contrast=rows(`
It was noisy|Isha finished the reading|Isha finished despite the noise|She stopped reading|The room was silent|She did not read
The puzzle was hard|Kabir solved it|Kabir solved a difficult puzzle|He ignored it|It was easy|He broke it
Meera was tired|she completed the task|Meera completed it despite being tired|She slept instead|She was not tired|She forgot the task
The road was long|Arjun reached school|Arjun reached school despite the long road|He never left|The school was closed|The road was short
Diya had little time|she checked her work|Diya checked despite limited time|She never checked|She had plenty of time|She lost her work
The internet was slow|Rohan uploaded the file|Rohan uploaded despite the slow internet|He deleted it|The internet was fast|He did not upload
Sana felt shy|she asked a question|Sana asked despite feeling shy|She stayed silent|She asked no question|She felt no shyness
The instructions were long|Neel read them|Neel read despite their length|He skipped them|They were short|He wrote them
Anaya made an error|she tried again|Anaya tried again after an error|She gave up|She made no error|She never tried
The room was crowded|Vikram found a seat|Vikram found a seat despite the crowd|He did not find one|The room was empty|He left immediately
Aditi had a cold|she attended the online lesson|Aditi attended despite having a cold|She missed the lesson|She was well|She taught the lesson
The passage was unfamiliar|Zoya understood the main idea|Zoya understood despite unfamiliar material|She understood nothing|She knew the passage already|She did not read`);
const negative=split('the library stays open|the battery does not run out|the bus is not late|the teacher does not change the plan|the printer does not jam|the shop is open|the file is available|the lights stay on|the field is not wet|the meeting is not cancelled|the computer does not fail|the route is not blocked');
const unless=rows(`
the library closes|we will study there
the battery runs out|I will finish the lesson
the bus is late|we will arrive on time
the teacher changes the plan|we will meet on Friday
the printer jams|I will print the notes
the shop is closed|we will buy a notebook
the file is missing|I will read it
the lights go out|we will continue the game
the field is wet|we will play outdoors
the meeting is cancelled|I will attend
the computer fails|we will save the report
the route is blocked|we will walk to school`);
function english(i){
 const n=names[i],a=antonyms[i],ins=instructions[i],s=support[i],v=verbs[i],c=contexts[i],ct=contrast[i],u=unless[i];
 return [
 q(1,'Choose the correct introduction for '+n+'.','My name is '+n+'.',['My name are '+n+'.','I am name '+n+'.','Me is '+n+'.'],'Use a singular subject with is.','“My name is” is a standard complete introduction.'),
 q(1,'Which word means the opposite of “'+a[0]+'”?',a[1],a.slice(2),'Think of the reverse meaning.',a[1]+' is the opposite of '+a[0]+'.'),
 q(1,'The notice says: “'+ins[0]+'” What happens first?',ins[1],ins.slice(2),'Follow the sequence words.',ins[1]+' comes first in the instruction.'),
 q(2,'Your classmate says, “'+s[0]+'” Which response is most supportive?',s[1],s.slice(2),'Offer constructive help without judging.','A respectful, practical offer of support helps a learner.'),
 q(2,'Complete the sentence: “Yesterday, '+n+' ___ '+objects[i]+'.”',v[1],[v[0],v[2],v[3]],'Yesterday signals the past.','The simple past of '+v[0]+' is '+v[1]+'.'),
 q(2,'You need help with '+c+'. Which message is clearest?','Could you please explain '+c+'?',['Help ASAP!','Everything is wrong.','Hello, answer me.'],'State the specific issue politely.','A clear request makes the needed help identifiable.'),
 q(3,'Read: “Although '+(ct[0].startsWith('The ')||ct[0].startsWith('It ')?ct[0].charAt(0).toLowerCase()+ct[0].slice(1):ct[0])+', '+ct[1]+'.” What does it mean?',ct[2],ct.slice(3),'Although signals contrast.','The second event happened despite the first situation.'),
 q(3,'“Unless '+u[0]+', '+u[1]+'.” Which statement has the same meaning?',u[1]+' if '+negative[i]+'.',[u[1]+' only if '+u[0]+'.','The plan is definitely cancelled.','The condition does not matter.'],'Unless means except if.','The plan applies when the stated condition does not occur.')
 ];
}
const devices=rows(`
Which device captures your voice?|Microphone|Monitor|Printer|Mouse|A microphone converts sound into input.
Which device produces a paper copy?|Printer|Mouse|Webcam|RAM|A printer produces physical output.
Which device displays text and images?|Monitor|Microphone|Keyboard|Flash drive|A monitor displays visual output.
Which device controls an on-screen pointer?|Mouse|Speaker|Printer|SSD|A mouse is a pointing input device.
Which device captures a video of your face?|Webcam|Speaker|Keyboard|Router|A webcam captures video input.
Which device plays sound from a lesson?|Speaker|Scanner|Mouse|SSD|A speaker produces audio output.
Which device turns a paper page into a digital image?|Scanner|Speaker|Monitor|Keyboard|A scanner captures an image of a document.
Which component temporarily holds data while apps run?|RAM|Printer|Monitor|Headphones|RAM is working memory.
Which device can store files and plug into a USB port?|USB flash drive|Monitor|Microphone|Keyboard|A USB flash drive provides portable storage.
Which device connects a home network to the internet?|Router|Printer|Keyboard|Scanner|A router routes network traffic.
Which component executes program instructions?|CPU|Mouse|Printer|Screen|The CPU executes instructions.
Which device lets you listen privately?|Headphones|Scanner|Webcam|Mouse|Headphones produce audio for one listener.`);
const files=rows(`
You have two copies of a note. Which action changes a copy's name?|Rename|Delete|Print|Shut down|Renaming changes a filename.
You need a second copy of a photo in the same folder. Which action helps?|Copy and paste|Cut and paste|Delete|Log out|Copying preserves the original.
Where can you group related files?|Folder|Keyboard|Volume control|Webcam|A folder organizes files.
You want a file in another folder without retaining the original. Which action?|Cut and paste|Copy and paste|Print|Refresh|Cut and paste moves the file.
You edited a document. Which action keeps the changes?|Save|Close without saving|Delete|Mute|Saving writes changes to storage.
Which tool helps find a misplaced file by its name?|File search|Calculator|Camera|Volume control|File search locates matching filenames.
Which action sends a file to the recycle bin on a typical desktop?|Delete|Rename|Copy|Open|Ordinary deletion often moves a local file to the recycle bin.
Which action can recover a file that is still in the recycle bin?|Restore|Empty bin|Rename another file|Shut down|Restore returns the file from the bin.
Which action makes a new separate version of a document?|Save as with a new name|Close|Mute|Print preview|Save as creates a distinct saved file.
Which filename is most descriptive for your January maths notes?|January-maths-notes.pdf|file1.pdf|aaa.pdf|newnew.pdf|A descriptive name makes files easier to locate.
You need to arrange files from A to Z. Which feature?|Sort by name|Zoom|Mute|Rotate image|Name sorting orders filenames alphabetically.
Which action reduces the risk of losing a project if a device breaks?|Back up to another location|Rename only|Hide the file|Change wallpaper|A separate backup can survive device failure.`);
const storage=rows(`
Which survives a normal power-off?|Saved file on an SSD|Unsaved text only in RAM|Screen brightness image|Mouse pointer position|Saved storage is nonvolatile.
Which stores a photo for later?|Memory card|Speaker|Monitor|Microphone|Memory cards retain saved data.
Which is normally temporary working memory?|RAM|SSD|USB flash drive|DVD|RAM loses ordinary contents when power is removed.
Which stores saved apps on most modern laptops?|SSD|Keyboard|Screen|Webcam|SSDs store installed apps and files.
Which is a storage device?|External hard drive|Microphone|Mouse|Projector|External drives store data.
Which helps retain your document after shutdown?|Save to disk|Leave text unsaved|Increase volume|Unplug immediately|Saving writes data to persistent storage.
Which unit is commonly used for a large video file?|Megabytes|Minutes per hour|Degrees|Centimetres|Megabytes measure data size.
Which unit is larger?|Gigabyte|Megabyte|Kilobyte|Byte|A gigabyte is larger than a megabyte.
Which keeps a saved file when power is disconnected?|Flash drive|RAM|Display|CPU register|Flash storage is nonvolatile.
Which may lose its contents when power goes off?|RAM|Saved SSD file|Saved USB file|Printed notes|Ordinary RAM needs power to retain data.
Which can hold an offline copy of class notes?|Local drive|Microphone|Speaker|Mouse|A local drive stores files without a network.
Which is a sensible backup destination separate from your laptop?|External storage|Laptop screen|Laptop keyboard|Laptop RAM|Separate storage can protect a copy from laptop failure.`);
const apps=rows(`
Which app is best for writing a letter?|Word processor|Calculator|Music player|Camera|Word processors edit text documents.
Which app is best for making a slide presentation?|Presentation editor|File explorer|Audio player|Calculator|Presentation editors arrange slides.
Which app is best for organising scores in rows and columns?|Spreadsheet|Photo viewer|Clock|Voice recorder|Spreadsheets organize tabular data.
Which software opens web pages?|Web browser|Spreadsheet|File compressor|Media player|Browsers display web pages.
Which tool is best for cropping a picture?|Image editor|Calculator|Calendar|Text-only editor|Image editors manipulate pictures.
Which app is best for calculating monthly expenses with formulas?|Spreadsheet|Camera|Music player|Drawing pad|Spreadsheets support formulas.
Which app is best for recording your voice?|Audio recorder|Spreadsheet|File manager|Calendar|An audio recorder captures sound.
Which tool finds files by folder and filename?|File manager|Presentation editor|Music player|Calculator|File managers navigate storage.
Which app helps plan dated appointments?|Calendar|Image editor|Video player|Calculator|Calendars organize dated events.
Which tool is best for composing a message to a teacher's email address?|Email app|Calculator|Camera only|Music player|Email apps send electronic mail.
Which app is best for combining slides, titles and pictures for a talk?|Presentation editor|Clock|File search|Calculator|A presentation editor builds slide decks.
Which tool typically checks spelling in an essay?|Word processor|Audio player|Camera|File compressor|Word processors often include spelling tools.`);
const offline=rows(`
Which can you do without internet if the material is already saved?|Read a downloaded PDF|Watch a live stream|Open a new online-only page|Join a live meeting
Which works offline on a typical device?|Edit a local text file|Send an instant online message|Stream an online-only video|Download from a website
Which offline activity is possible with a saved image?|Crop the image in a local editor|Upload it to a cloud-only album|Open a new online search|Post it immediately
Which can you use without an internet connection?|Local calculator|Live web conference|Online-only dictionary|Cloud-only file not downloaded
Which is possible offline if it is saved locally?|Play a downloaded audio file|Stream live radio online|Join a remote call|Fetch new email
Which task normally needs an internet connection?|Join a live online class|Write text in a local editor|Open a local photo|Use an offline calculator
Which task can be performed without network access?|Rename a local file|Send a new email to a server|Browse a new online article|Join an online multiplayer server
Which task requires a network connection to the internet?|Fetch a new webpage from a remote website|Open a saved document|Calculate 12 plus 8 locally|Draw offline
Which offline task is possible on a laptop?|Create a local folder|Upload a new cloud file|Stream live TV online|Send a social media post
Which can work offline after downloading the material?|Read an offline ebook|Attend a live web session|Open an online-only test|Synchronize new messages
Which task can be completed locally?|Create a spreadsheet and save it locally|Send it to a remote email server|Upload it to a website|Receive a live video call
Which typically requires internet access?|Search for new results on a web search engine|Read a saved photo|Use a local calculator|Rename a local document`);
const troubleshoot=rows(`
A wired mouse is not responding. What is a sensible first check?|Check its connection|Erase the disk|Replace the computer immediately|Share your password
A video has no sound but other apps do. What should you check first?|The video's mute and volume settings|Delete every video|Reset all accounts|Remove the keyboard
The screen is dark but the computer is running. What is a reasonable first check?|Display brightness and cable connection|Delete documents|Change all passwords|Install an unknown app
A printer shows no paper. What should you do first?|Check and load the correct paper|Reinstall the operating system|Delete the document|Replace the monitor
Your laptop battery is low. What is the simplest next step?|Connect an appropriate charger|Erase files|Disable all security|Remove the screen
A page is stuck loading while other pages open. What is a reasonable first step?|Reload that page|Factory-reset the device|Delete all passwords|Replace the keyboard
A typed sentence is accidentally deleted. What can you try immediately?|Undo|Format the disk|Delete the document|Restart the router
A USB drive is not detected. What is a reasonable first check?|Try a known working USB port|Erase the computer|Share your PIN|Reset every website
An app is frozen. What is a reasonable first step?|Close and reopen the affected app if possible|Delete all apps|Buy a new laptop|Disable security updates
A document looks too small on screen. What can you try?|Increase document zoom|Remove all fonts|Erase the file|Replace the CPU
A laptop says it is disconnected from Wi-Fi. What should you check first?|Whether Wi-Fi is enabled and connected|Delete the operating system|Remove the battery permanently|Share your login
A webcam is not working in one app. What should you check first?|That app's camera selection and permission|Factory-reset immediately|Erase your photos|Replace your disk`);
const formats=rows(`
Which file extension commonly identifies a PDF document?|.pdf|.mp3|.png|.exe|PDF usually preserves fixed document layout.
Which extension commonly identifies an audio file?|.mp3|.pdf|.docx|.png|MP3 is an audio format.
Which extension commonly identifies a spreadsheet?|.xlsx|.jpg|.mp3|.txt|XLSX is a spreadsheet format.
Which extension commonly identifies a plain text file?|.txt|.mp4|.png|.xlsx|TXT holds plain text.
Which extension commonly identifies a video file?|.mp4|.pdf|.txt|.xlsx|MP4 commonly contains video.
Which extension commonly identifies a compressed archive?|.zip|.jpg|.mp3|.pdf|ZIP is an archive format.
Which extension commonly identifies an image?|.png|.mp3|.txt|.xlsx|PNG is an image format.
Which extension commonly identifies an editable word processing document?|.docx|.mp3|.jpg|.exe|DOCX commonly holds editable documents.
Which extension commonly identifies a presentation?|.pptx|.mp3|.txt|.png|PPTX holds presentation slides.
Which file is usually best for sharing a fixed-layout worksheet to print?|worksheet.pdf|worksheet.mp3|worksheet.zip only|worksheet.exe|A PDF preserves a page layout.
Which file format commonly holds comma-separated tabular text?|.csv|.mp4|.jpg|.mp3|CSV stores delimited rows of text.
Which extension is typically an executable on Windows rather than an ordinary photo?|.exe|.jpg|.png|.jpeg|An EXE is an executable file.`);
function computer(i){
 const size=120+15*i,count=3+i%4,total=size*count;
 return [from(1,devices[i],'Think about the device’s purpose.'),from(1,files[i],'Think about what the action changes.'),from(1,storage[i],'Distinguish stored data and temporary data.'),
 from(2,apps[i],'Match the task to the software.'),q(2,offline[i][0],offline[i][1],offline[i].slice(2),'Consider whether the task needs a remote server.','Local tasks can run offline; remote online services need a connection.'),
 q(2,troubleshoot[i][0],troubleshoot[i][1],troubleshoot[i].slice(2),'Begin with a small, safe and reversible check.','Check the likely cause before making major changes.'),
 from(3,formats[i],'Check what the file type represents.'),
 q(3,'A folder contains '+count+' files of '+size+' MB each. What is their combined size?',total+' MB',[size+' MB',(total+size)+' MB',(total-size)+' MB'],'Multiply the count by the size.',count+' × '+size+' = '+total+' MB.')];
}
const scams=rows(`
A message offers a free phone if you share your login OTP.|Never share the code; ignore and report.|Send the code|Send a friend's code|Post the message publicly
A caller claims to be your bank and asks for your UPI PIN.|End the call and verify using the official bank channel.|Read the PIN aloud|Send a screenshot of the PIN|Ask the caller to choose a PIN
A stranger sends a prize link asking for your school password.|Do not enter it; verify independently.|Enter the password|Forward the password to friends|Turn off security
A game chat promises free coins if you reveal your account password.|Refuse and report the request.|Share the password|Use the same password on another site|Post your login publicly
A text claims a delivery failed and asks for a card PIN.|Do not share the PIN; check through a trusted delivery channel.|Send the PIN|Call the number in the text and disclose the PIN|Ask a friend to send theirs
A caller claims to be technical support and demands your recovery code.|Refuse and use the official support channel.|Read the code aloud|Post the code online|Disable account security
An unknown person asks for a verification code to join a study group.|Keep the code private and verify the group.|Send the code|Send your password too|Share the code in a public group
A fake contest asks you to enter a banking OTP to claim a prize.|Ignore the request and report it.|Enter the OTP|Forward it to contestants|Turn off alerts
A message offers homework answers if you supply your login details.|Keep your credentials private and report the message.|Send your details|Borrow a friend's account|Post the credentials in chat
A stranger offers a scholarship and asks for your debit card PIN.|Check through the official scholarship provider; never share the PIN.|Send the PIN|Send a card photo|Ask a friend to send theirs
A message asks for your email recovery code to unlock free software.|Do not share the code; verify the offer independently.|Enter the code|Disable two-factor protection|Send the code to a group
A caller says your account will be locked unless you tell them your OTP.|Keep the OTP private and contact official support yourself.|Read it aloud|Send it by text|Post it on social media`);
const passwords=rows(`
Which is safest for a new account?|A unique long passphrase generated for that account|Your name|12345678|The same password used everywhere
Two sites need passwords. Which is safer?|Use different strong passwords|Reuse one short password|Use your birthday on both|Share a password with classmates
Where is an appropriate place to store unique passwords?|A reputable password manager|A public post|A class group chat|A shared public document
Your password appears in a breach notification from a trusted source. What should you do?|Change it and any reused copies; enable extra protection|Ignore it forever|Share it with friends|Make it shorter
A friend wants to borrow your account password. What is safer?|Keep it private and use an approved sharing method if available|Send it in chat|Post it in class|Use a single shared password
Which is most useful against credential reuse attacks?|Unique passwords for each service|One password everywhere|Your first name|Four consecutive digits
Which is a weak password choice?|Your publicly known date of birth|A unique random long password|A manager-generated password|A unique long passphrase
Which habit protects a password?|Never share it with unsolicited contacts|Write it in an open group|Use it as your profile name|Tell a stranger
A new service asks you to create a password. What should you avoid?|Reusing your school password|Using a unique passphrase|Using a trusted password manager|Using a long random password
Which is the best reason to use long unique passwords?|They reduce guessing and reuse risks|They make the screen brighter|They remove all malware|They guarantee a site is honest
Your account allows a strong passphrase. What is a good approach?|Choose several unrelated words uniquely for the account|Use the service name alone|Use your phone number|Use the word password
Which practice is better when a password is suspected stolen?|Change it promptly via the official service|Keep it forever|Share it in a group|Disable login alerts`);
const privacy=rows(`
You want to share a friend's picture online.|Ask for their permission first.|Post it secretly|Add their home address|Send it to strangers
A classmate shares a private message with you.|Keep it private unless they consent or safety requires trusted help.|Post a screenshot|Forward it for fun|Add their phone number
A new game asks for your home address without a clear reason.|Avoid giving unnecessary personal information.|Post your full address|Share your friend's address|Publish your location
You are about to post a group photo.|Check that the people in it are comfortable with sharing.|Post without asking|Tag unknown people|Add school ID numbers
A public profile asks for your date of birth and school details.|Limit personal information and check privacy settings.|Make all details public|Add your family's phone numbers|Publish your password
A stranger in a chat asks for your daily school route.|Do not share it; seek help from a trusted adult if needed.|Send an exact route|Send a live location|Share a friend's route
Your friend asks you to remove their photo from your post.|Respect the request and remove it.|Keep posting it|Send it to more people|Mock the request
A worksheet contains another student's private phone number.|Avoid posting or spreading it.|Publish the whole worksheet|Share the number with strangers|Add the student's address
You want to use someone's artwork in a public project.|Check permission or licence and credit as required.|Claim you created it|Remove their name|Publish it without checking
An app asks to access your contacts though it only displays a clock.|Deny unnecessary permission.|Grant everything automatically|Upload your contacts publicly|Share your login
Someone sends an embarrassing video of a classmate.|Do not forward it; seek trusted support if needed.|Share it for laughs|Post it publicly|Tag the classmate
You are filling in an online form.|Share only necessary details with a verified service.|Give every detail to anyone|Add a friend's password|Post a screenshot publicly`);
const verify=rows(`
An email says your school account expires today and includes a link.|Open the known school portal directly to check.|Click immediately|Reply with a password|Open every attachment
A text says your parcel needs a small payment.|Check the order in the official seller or delivery app.|Pay through the message link|Share your PIN|Forward the link
A site claims you won a scholarship but asks for sign-in details.|Check the official scholarship provider separately.|Enter details immediately|Share an OTP|Install its unknown app
A message says your subscription failed.|Open the service directly and check your account.|Use the message's login page|Send card details by reply|Disable security
An email threatens to close your mailbox unless you confirm.|Use the mail provider's official security page.|Reply with your password|Download its attachment|Forward to all contacts
A message claims your teacher changed the assignment link.|Confirm through the course's known official channel.|Enter your login wherever it points|Share your password|Download an unknown program
A social post says a prize is reserved for you.|Check the organiser's official site independently.|Trust the logo alone|Send your bank details|Click every advert
A text says your electricity bill is overdue.|Verify on the official provider site or known number.|Pay an unknown number|Share OTP|Install its app immediately
A copied school notice advertises an urgent new fee.|Confirm through the school's known contact.|Pay instantly using the notice|Forward bank details|Ignore all official channels
An email asks to reset your password after a supposed attack.|Go to the official account settings independently.|Follow an unfamiliar link|Send the old password|Turn off alerts
A message tells you to vote for a friend via a login link.|Ask the friend through a known channel and verify the site.|Enter your school password|Send your OTP|Download an unknown file
A fake-looking message claims your exam result is ready.|Check the official exam portal directly.|Share your PIN|Click the unfamiliar link|Forward private data`);
const mfa=rows(`
Why enable multi-factor authentication?|It adds another identity check beyond a password.|It removes all scams|It makes files smaller|It shares passwords
Someone knows your password. What may still block sign-in?|A second authentication factor|A brighter screen|A new wallpaper|A larger keyboard
An unexpected sign-in approval appears on your phone. What should you do?|Reject it and check your account via official settings.|Approve it automatically|Share the code|Ignore suspicious activity forever
What should you do with backup authentication codes?|Store them securely and privately.|Post them in a group|Send them to strangers|Use them as a profile name
A service supports an authenticator app. What does it help with?|Providing an additional identity check|Playing videos|Deleting all spam|Improving internet speed
A stranger asks for your authentication code.|Keep it private.|Read it aloud|Post it online|Send it to a stranger
Which combination is an example of two distinct factor types?|Password plus a registered authenticator device|Two copies of the same password|Your name twice|Two public usernames
Why is a second factor useful?|A stolen password alone may not be enough to sign in.|It prevents every unsafe download|It guarantees websites are genuine|It removes the need for caution
You receive a code you did not request. What is sensible?|Do not share it; check official account security.|Send it to the next caller|Approve all requests|Publish it
What should you do before replacing a device used for authentication?|Check your official recovery and transfer options.|Post recovery codes publicly|Disable the account password|Send all codes to strangers
Which is safer for an account that supports MFA?|Enable MFA with an available trusted method.|Use only a short password|Share login codes publicly|Approve unknown requests
What does MFA not guarantee?|That every message or website is genuine.|An additional sign-in check when configured|Greater resistance to stolen passwords alone|Another layer of account protection`);
const shared=rows(`
You finished using a school library computer.|Sign out and close the session.|Leave the account open|Save credentials in the browser|Disable security
A shared computer offers to remember your password.|Decline and sign out when done.|Accept on a public machine|Write it on the desk|Share the login
You must leave a shared device for a moment.|Lock the screen or sign out.|Leave private pages open|Turn off authentication|Give everyone your password
You downloaded a private document on a public computer.|Remove the local copy if permitted and sign out.|Leave it for anyone|Post it online|Save login details
You notice someone else's account is still open on a shared machine.|Do not access it; notify staff or sign out appropriately.|Read their messages|Change their password|Copy their files
A public device asks to save your card details.|Decline and use a trusted device for sensitive tasks.|Save the details|Share the card PIN|Post a screenshot
You used a shared classroom browser for a course.|Sign out before leaving.|Keep your session open|Enable automatic sign-in|Tell others your password
A friend wants to use your signed-in tablet.|Lock your account or switch to an appropriate guest profile.|Hand over your private messages|Share every password|Disable screen lock
You used a borrowed laptop to check email.|Sign out and avoid retaining credentials.|Leave mail open|Save password permanently|Forward private mail
You see a shared browser's saved login for another person.|Do not use it; inform responsible staff.|Sign in as them|Copy their details|Post their username and password
You finish an online exam on a public computer.|Sign out and close the exam session.|Leave it open|Save recovery codes|Share your session
You are lending your phone briefly.|Use a guest or restricted mode if available; protect your private apps.|Share your PIN publicly|Leave banking apps open|Disable the screen lock`);
const evidence=rows(`
An email with a school logo requests payment to a new bank account.|Confirmation via the school's known contact|A colourful logo|An urgent deadline|A matching font
A social message claims a government benefit requires a fee.|Confirmation on the official service|Many emojis|A forwarded screenshot|A countdown
A caller claims to be your mobile provider.|Verification through the provider's official support channel|A confident voice|Your first name|A loud ringtone
A post announces a new exam date.|The official exam authority's notice|The number of shares|A screenshot without source|An anonymous comment
A website offers a discounted course.|Confirmation from the verified course provider|A bright banner|A celebrity photo|An urgent timer
An email advertises a refund from an online shop.|Confirmation in the shop's official account or support|A similar-looking logo|An exclamation mark|An unfamiliar link
A message claims your account needs identity verification.|A notice in the official account portal|The message's urgency|A copied logo|Its colourful background
A friend forwards a notice about school closure.|Confirmation from an official school announcement|A large group forwarding it|A striking photo|A rumour
A contest asks for personal details.|Verification of the organiser and its official rules|A prize image|Many likes|An urgent deadline
A download claims to be a textbook app.|The official publisher's verified distribution channel|A popular-looking name|A colourful icon|A stranger's recommendation
A message claims a payment failed.|Your official transaction record or trusted support|A screenshot sent by the caller|A threatening message|A logo
A notice says the course portal has moved.|Confirmation through Nalanda Nexus's known official channel|A similar-looking domain alone|A shared image|A countdown`);
const websecurity=rows(`
A site uses HTTPS. What does that indicate?|The connection to that site is encrypted.|Every claim is true|All downloads are safe|The seller is honest
A browser shows a certificate warning. What is safest?|Stop and verify the address and service.|Ignore the warning and enter a password|Post your login online|Turn off all browser checks
A URL looks similar to your school's official domain but differs by one letter.|Verify the exact official address before signing in.|Trust the similar spelling|Enter your password to test it|Share your OTP
A website uses a padlock but requests an unusual payment.|Verify the payment independently; a padlock does not establish trust.|Pay immediately because of the lock|Share your banking PIN|Assume it is official
A download appears on an unfamiliar site. What is safer?|Use the verified official source.|Trust the biggest download button|Disable antivirus|Install anything marked free
A website opens a login page through a surprising redirect.|Check the exact destination before entering credentials.|Trust any page with a familiar logo|Enter your password first|Share your login in chat
Which is true about browser encryption?|It protects data in transit to the site when properly configured.|It proves all content is accurate|It guarantees the operator is honest|It prevents every account theft
A site has no secure connection for a password form.|Avoid entering sensitive information and use the official secure site.|Enter it anyway|Send a screenshot of the password|Disable warnings
A website has many reviews and a valid certificate.|These still do not guarantee that it is safe or truthful.|Every product must be genuine|All files are malware-free|A password is never needed
You see a link shortened to hide its destination.|Verify where it goes before opening or use the official site.|Trust all short links|Enter credentials immediately|Forward it to the class
A browser says the URL is secure. What should you still check?|That the domain is the intended service.|Only the background colour|Only the font size|Only the number of adverts
A website asks to install a browser extension to claim a prize.|Decline unless verified and genuinely needed.|Install it without checking|Grant every permission|Disable security controls`);
function cyber(i){
 const build=(tier,row,prefix,hint,why)=>q(tier,prefix+row[0],row[1],row.slice(2),hint,why);
 return [
 build(1,scams[i],'','Keep credentials and codes private.','Unsolicited requests for secrets are unsafe; use verified channels.'),
 build(1,passwords[i],'','Think about length, uniqueness and privacy.','Strong unique credentials and secure storage reduce account risks.'),
 build(1,privacy[i],'What is the safest response? ','Respect consent and limit personal information.','Protect privacy and seek trusted help when needed.'),
 build(2,verify[i],'','Check the claim through an independent known channel.','Independent verification avoids relying on suspicious links.'),
 build(2,mfa[i],'','Consider additional authentication and unexpected requests.','An extra identity check helps protect accounts; never share codes.'),
 build(2,shared[i],'What should you do? ','Consider who might use the device next.','Protect private sessions and avoid leaving credentials behind.'),
 build(3,evidence[i],'Which evidence is strongest? ','Appearances and urgency can be copied.','A verified independent source is stronger than superficial clues.'),
 build(3,websecurity[i],'','Connection security is different from trust.','Check the intended service, address and independent evidence before trusting it.')
 ];
}
const groups=rows(`
Rose|Lotus|Jasmine|Potato|The first three are flowers.
Sparrow|Parrot|Pigeon|Cat|The first three are birds.
Spoon|Fork|Knife|Pencil|The first three are eating utensils.
Circle|Square|Triangle|Banana|The first three are geometric shapes.
Monday|Friday|Sunday|April|The first three are days of the week.
January|June|October|Tuesday|The first three are months.
Bus|Car|Bicycle|Notebook|The first three are vehicles.
Red|Blue|Green|Desk|The first three are colours.
Shirt|Trousers|Jacket|Plate|The first three are clothing.
Hammer|Screwdriver|Spanner|Orange|The first three are tools.
Piano|Flute|Drum|Chair|The first three are musical instruments.
Wheat|Rice|Maize|Soap|The first three are grains.`);
const rules=rows(`
library members|membership cards|Riya
team captains|armbands|Kabir
quest guardians|silver keys|Meera
science club members|club badges|Arjun
registered runners|race numbers|Diya
museum guides|guide passes|Rohan
volunteers|volunteer stickers|Sana
tournament players|player IDs|Neel
archive keepers|archive permits|Anaya
festival helpers|helper tags|Vikram
robotics members|tool passes|Aditi
book club members|reading cards|Zoya`);
const conditions=rows(`
the lamp is lit|the door opens
the token is valid|the scanner accepts it
the bell rings|the signal flashes
the switch is on|the fan runs
the key fits|the lock opens
the sensor activates|the indicator turns red
the code is correct|the panel unlocks
the timer ends|the buzzer sounds
the button is pressed|the screen lights up
the pass is approved|the system admits the visitor
the lever is pulled|the bridge lowers
the puzzle is solved|the chest opens`);
function logic(i){
 const step=2+i,start=5+i,arr=Array.from({length:4},(_,j)=>start+step*j),n=start+step*4,g=groups[i],r=rules[i],c=conditions[i];
 const a=names[i],b=names[(i+1)%12],d=names[(i+2)%12];
 const seq=[i+2];for(let j=1;j<5;j++)seq.push(seq.at(-1)+2*j+2);
 const next=seq.at(-1)+12;
 return [
 q(1,'Complete the pattern: '+arr.join(', ')+', ?',''+n,[''+(n-1),''+(n+1),''+(n+step)],'Find the constant difference.','Each term increases by '+step+'.'),
 q(1,'Which does not belong with the other three?',g[3],g.slice(0,3),'Find the common category.',g[4]),
 q(2,'All '+r[0]+' have '+r[1]+'. '+r[2]+' belongs to that group. What must follow?',r[2]+' has the required '+r[1]+'.',[r[2]+' leads the group.','Only '+r[2]+' belongs to the group.',r[2]+' is the oldest member.'],'Apply the rule to one member.','Every member has the stated item.'),
 q(2,a+' is taller than '+b+'. '+b+' is taller than '+d+'. Who is shortest?',d,[a,b,'Cannot tell'],'Order the three names.',['Tallest to shortest:',a,b,d].join(' ')),
 q(3,'Complete the pattern: '+seq.join(', ')+', ? (Differences grow by 2.)',''+next,[''+(next-2),''+(next+2),''+(next+4)],'The next difference is 12.',''+seq.at(-1)+' + 12 = '+next+'.'),
 q(3,'In this puzzle, if '+c[0]+', '+c[1]+'. The second event did not happen. Assuming the rule always holds, what follows?','The first condition was false.',['The first condition was true.','The first condition always happens.','Nothing can ever happen.'],'If the first condition held, the second would happen.','The stated implication rules out the first condition when its consequence is false.')
 ];
}
const investigations=rows(`
Two articles give different exam dates.|Check the official exam notice.|Choose the newer-looking article|Pick the one with more likes|Ignore both
Two classmates give different answers to a maths problem.|Check the calculation step by step.|Choose your best friend’s answer|Choose the longer answer|Guess
Two reports give conflicting rainfall figures.|Check the original measurement source.|Choose the largest number|Ask the loudest person|Average unrelated figures
Two posters list different event venues.|Ask the official organiser.|Choose the prettier poster|Choose the nearest venue regardless|Trust the oldest poster
Two recipes claim different cooking times.|Check the recipe conditions and reliable instructions.|Choose the shortest time automatically|Use neither even with evidence|Guess
Two notes disagree on the meaning of a word.|Check a reliable dictionary and context.|Pick the most familiar meaning always|Choose the longest definition|Ignore the word
Two product listings provide different capacities.|Compare the official specification for the exact model.|Choose the flashier image|Trust any review|Choose the largest number
Two students disagree about the timetable.|Check the current official timetable.|Vote by popularity|Ask the tallest student|Pick a random time
Two charts claim different class totals.|Inspect the underlying counts and labels.|Choose the chart with brighter colours|Trust the larger chart|Ignore the labels
Two news posts describe different facts.|Look for original evidence and reliable reporting.|Choose the one with more comments|Choose your favourite headline|Forward both as fact
Two worksheets give conflicting instructions.|Ask the teacher or check the current assignment.|Follow the oldest blindly|Choose the shortest|Invent a rule
Two weather summaries give different temperatures.|Check their location, time and measurement source.|Choose the warmest|Pick the best-looking graph|Guess`);
const tests=rows(`
One website fails on several devices but other sites work.|Check that site from a different network.|Delete all files|Change every password|Replace all devices
One printer fails while another works with the same document.|Check the first printer's status and connection.|Delete the document|Replace all computers|Change the internet provider
One app cannot play sound while other apps can.|Check that app's sound settings.|Replace all speakers|Erase all files|Change your school login
One room's light fails but lights elsewhere work.|Check the affected light or its local switch safely.|Replace every light|Ignore all evidence|Change the internet password
One file will not open but other files of the same type do.|Try another known copy of the same file.|Delete every file|Reinstall all apps immediately|Replace the keyboard
One student cannot sign in but others can.|Check that student's account via official support without sharing secrets.|Reset everyone's passwords|Delete their work|Shut down the network
One pencil leaves faint marks but others work on the same paper.|Try that pencil on another sheet to isolate the cause.|Throw away all paper|Replace every pencil|Change rooms
One speaker is quiet while another plays the same audio clearly.|Compare its volume and connection.|Delete the audio|Replace all laptops|Reset every login
One plant is wilting while others nearby look healthy.|Check that plant's soil and local conditions.|Water every plant heavily without checking|Remove all plants|Guess the reason
One link is broken but the rest of the course works.|Check the target address or ask the teacher.|Delete all lessons|Change all passwords|Replace your phone
One keyboard key fails while other keys work.|Test that key in another app.|Erase the disk|Change your internet plan|Replace the monitor
One class chart has an unexpected value.|Check the original entry and calculation.|Delete the whole chart|Change all entries to match|Ignore the value`);
const evidenceClaims=rows(`
A video has two million views.
A post has thousands of likes.
A message is forwarded by many classmates.
An advertisement has a famous actor.
A colourful infographic looks professional.
A rumour is repeated in several chats.
A review has hundreds of reactions.
A headline is trending.
A post has a verified-looking logo.
A video is shared by a friend.
A claim appears on a popular page.
A screenshot has many comments.`);
const relationships=rows(`
students who read more|higher reading scores
students who practise typing more|faster typing speeds
students who revise regularly|higher quiz results
students who attend more classes|higher project scores
students who solve more puzzles|higher puzzle scores
students who take more notes|better recall scores
students who practise spelling|higher spelling scores
students who do more exercises|higher maths scores
students who use practice sheets more|higher worksheet scores
students who read more instructions|fewer task errors
students who review more examples|better practice results
students who complete more practice tasks|higher challenge scores`);
function analysis(i){
 const r=investigations[i],t=tests[i],a=5+i,b=9+i*2,c=7+i;const m=12+2*i,delta=3+i,k=relationships[i];
 const labels=['Team A','Team B','Team C'];
 const values=[a,b,c]; // B is always uniquely highest.
 return [
 q(1,r[0]+' What is the best first step?',r[1],r.slice(2),'Check primary evidence.','Return to the most relevant reliable source.'),
 q(1,'The teams collected tokens: '+labels.map((l,j)=>l+': '+values[j]).join('; ')+'. Which collected the most?',labels[1],[labels[0],labels[2],'All equal'],'Compare the three values.',b+' is the largest number.'),
 q(2,t[0]+' Which test is most useful first?',t[1],t.slice(2),'Isolate the possible cause.','A targeted check helps distinguish causes before changing unrelated things.'),
 q(2,evidenceClaims[i][0]+' Does that alone prove its claim is true?','No; check reliable evidence.',['Yes, popularity proves it.','Yes, if a friend shares it.','Yes, if it has a picture.'],'Popularity is different from evidence.','A popular claim can still be inaccurate.'),
 q(3,'Three quiz scores are '+(m-delta)+', '+m+', '+(m+delta)+'. What is the mean?',''+m,[''+(m-1),''+(m+1),''+(m+delta)],'Add the scores and divide by three.','The sum is '+(m*3)+'; the mean is '+m+'.'),
 q(3,'A class survey finds '+k[0]+' tend to have '+k[1]+'. What does this observation alone establish?','An association, not proof of a causal effect.',['The first behaviour definitely caused all results.','There can be no other factors.','Every student had the same result.'],'Association does not prove cause.','Other factors could contribute to the observed relationship.')
 ];
}
const situations=split('a new riddle|a vocabulary challenge|a spreadsheet exercise|a digital safety puzzle|a reading task|a number pattern|a file organisation task|a short presentation|a data chart|an online lesson|a coding concept|a revision challenge');
function reflection(i){
 return [
 ['When '+situations[i]+' feels difficult, what would you prefer to do?',['Try another approach','Ask for guidance','Look at an example','Take a break and return','Prefer not to say']],
 ['How comfortable would you feel explaining '+situations[i]+' in English to a group?',['Very comfortable','Comfortable with preparation','Prefer a small group','Would like more practice','Prefer not to say']],
 ['If a new app could help with '+situations[i]+', how would you prefer to learn it?',['Try its features','Watch a demonstration','Read instructions','Ask someone to demonstrate','Prefer not to say']],
 ['After a mistake in '+situations[i]+', what support would help you most?',['An explanation','A similar challenge','A worked example','A discussion with a teacher','Prefer not to say']]
 ].map(([prompt,options])=>({tier:0,prompt,options,answer:null,hint:'',explanation:'All preferences are valid and may change.'}));
}
const builders={english,computer,cyber,logic,analysis,reflection};
export const weeklyForms=Object.freeze(Array.from({length:SEASON_WEEKS},(_,i)=>Object.freeze(Object.entries(builders).flatMap(([domain,build],d)=>build(i).map((item,j)=>{
 // Rotate answer positions across domains and weeks, preserving reflection order.
 const shift=(i+3*j+d)%4;
 const options=item.answer===null?item.options:[...item.options.slice(4-shift),...item.options.slice(0,4-shift)];
 return Object.freeze({...item,domain,id:'s1-w'+String(i+1).padStart(2,'0')+'-'+domain+'-'+(j+1),options:Object.freeze(options),answer:item.answer===null?null:shift});
})))));
export function seasonWeek(date){
 if(typeof date!=='string')return null;
 const elapsed=Date.parse(date+'T00:00:00Z')-Date.parse(SEASON_START+'T00:00:00Z');
 return Number.isFinite(elapsed)&&elapsed>=0?Math.floor(elapsed/604800000):null;
}
