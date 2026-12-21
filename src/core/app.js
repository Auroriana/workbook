const $=id=>document.getElementById(id);
const IC={pen:'<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',dots:'<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',dup:'<path d="M14 3H6a2 2 0 0 0-2 2v14M18 7H9a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/>',trash:'<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',paste:'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',grip:'<circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/>',plus:'<path d="M12 5v14M5 12h14"/>',move:'<path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/>',fit:'<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>',download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',chevd:'<path d="M6 9l6 6 6-6"/>',chevu:'<path d="M18 15l-6-6-6 6"/>'};
const ic=n=>'<svg viewBox="0 0 24 24">'+IC[n]+'</svg>';
const ACCENTS={Red:358,Coral:8,Orange:18,Amber:30,Gold:42,Yellow:56,Olive:75,Lime:100,Green:140,Mint:158,Teal:174,Cyan:188,Sky:198,Blue:207,Indigo:232,Purple:257,Violet:275,Magenta:300,Pink:322,Rose:340};
const MODES={auto:'Auto',light:'Light',dark:'Dark',black:'Black'};
const DEF_NAME="Paano ba 'yan?";
const GRID=8;/* px per grid unit. Positions and sizes are stored in grid units */
/* Tools: one fixed chapter, shared by every book, that only holds widgets. It is never in appData.chapters, so it cannot be renamed, copied or deleted */
const TOOLS_ID='__tools__';
const TOOLS_CHAP={id:TOOLS_ID,bookId:null,name:'Tools',description:'Your widgets in one place. Move, resize or remove them, and add more with + Add.'};
const WIDGET_DEFS={calc:{title:'Time Calculator',w:45},schedule:{title:'Smart Schedule',w:36},formatter:{title:'Quote Formatter',w:55,h:64},scheduleimport:{title:'Schedule Import',w:60},image:{title:'Image',w:40},csat:{title:'Daily Summary',w:60},scratchpad:{title:'Scratch Pad',w:40,h:32},kcalc:{title:'Calculator',w:38,h:76},ahtgoal:{title:'AHT Goal',w:44},checklist:{title:'Checklist',w:40,h:46}};
const DEFAULT_TOOLS=['calc','formatter','scheduleimport'];
function newWidgetPage(type,chapterId){const d=WIDGET_DEFS[type]||{title:'Widget',w:45};
 return {id:'p_'+rid(),chapterId:chapterId,containerId:'',title:d.title,content:'',isWidget:true,widgetType:type,w:d.w,h:d.h}}
function ensureTools(){/* first run only: every widget starts in Tools. Ones you delete stay deleted */
 if(!appData.toolsSeeded){if(!appData.pages.some(p=>p.chapterId===TOOLS_ID))DEFAULT_TOOLS.forEach(t=>appData.pages.push(newWidgetPage(t,TOOLS_ID)));appData.toolsSeeded=true}
 if(!appData.csatSeeded){/* the CSAT Calculator is added to Tools once, existing workspaces included. If you delete it, it stays deleted */
  if(!appData.pages.some(p=>p.isWidget&&p.widgetType==='csat'))appData.pages.push(newWidgetPage('csat',TOOLS_ID));appData.csatSeeded=true}
 if(!appData.sumMerged){/* the CSAT Calculator and the Daily Report are now one board: Daily Summary */
  const rp=appData.pages.filter(p=>p.isWidget&&p.widgetType==='report'),cs=appData.pages.find(p=>p.isWidget&&p.widgetType==='csat');
  if(!cs&&rp.length){rp[0].widgetType='csat';rp[0].title='Daily Summary';rp.shift()}
  appData.pages=appData.pages.filter(p=>!rp.includes(p));
  appData.pages.forEach(p=>{if(p.isWidget&&p.widgetType==='csat'){if(!p.title||p.title==='CSAT Calculator')p.title='Daily Summary';p.w=Math.max(+p.w||0,60);p.h=0;p.x=undefined;p.y=undefined}});/* wider + taller now, so it is placed again in a free spot */
  appData.sumMerged=true}}
/* Documentation: two fixed chapters (Notations, What if) shared by every book. Like Tools they are never in appData.chapters, so they cannot be renamed, copied or deleted.
   Their boards and pages are ordinary ones in appData (seeded once from DOC_BOOK), so you can edit, move and resize them like anything else */
const DOC_BOOK={"chapters":[{"name":"Notations","description":"Notations, for completed endorsements","containers":[{"name":"Common","x":2,"y":2,"w":131,"h":48,"border":"","bg":""},{"name":"Make a payment/Payment extension","x":2,"y":52,"w":67,"h":40,"border":"","bg":""},{"name":"Address - Mailing/All","x":135,"y":2,"w":63,"h":48,"border":"","bg":""},{"name":"Reinstatement","x":126,"y":52,"w":72,"h":40,"border":"","bg":""},{"name":"Autopay - EZP Enrollment/RCC","x":151,"y":94,"w":47,"h":52,"border":"","bg":""},{"name":"WSR - Agent change/Refund/Mileage","x":71,"y":52,"w":53,"h":40,"border":"","bg":""},{"name":"Account Endorsements","x":2,"y":94,"w":147,"h":52,"border":"","bg":""},{"name":"Driver & Occupant - Add/Remove","x":2,"y":148,"w":119,"h":59,"border":"","bg":""},{"name":"Vehicle - Add/Remove/Update/Suspend/Restore","x":123,"y":148,"w":75,"h":59,"border":"","bg":""}],"pages":[{"title":"Termination","content":"Customer Name: XXX\nRequested Action: Termination request\nCompleted Action: Termination: XXX\nReason for Termination: XXX \nEffective Date of New Coverage: XX/XX/XXXX\nNew Company Provided: [Yes]\nIf Yes, New Company: XXX\nEffective Date of Termination: XX/XX/XXXX\nPending EZP or RCC Withdrawal within Next 48 Hours: [No]\nInformed of Possible Tag or Plate Requirement and Potential Fees (MD, SC, WV): [No]","variants":null,"activeVariant":0,"x":55,"y":2,"w":73,"h":39,"container":0},{"title":"General","content":"Name: XXX\nReason for Inquiry: XXX\nDid you provide due dates/amounts to customer? [Yes]\nAdditional Explanation Provided: [Yes]\nInformation/Advice Provided: XXX","variants":null,"activeVariant":0,"x":2,"y":2,"w":51,"h":39,"container":0},{"title":"Made a payment","content":"Customer Name: XXX\nAmount Paid: $XXX\nPayment Method: XXX\nIf Scheduled Payment: [N/A | Yes]\nWas Current Amount Due Paid in Full? [Yes]\nConfirmation Number: [000 000000] \nIf No - Customer Informed of Remaining Balance and Due Date: [No]","variants":[{"title":"Made a payment","content":"Customer Name: XXX\nAmount Paid: $XXX\nPayment Method: XXX\nIf Scheduled Payment: [N/A | Yes]\nWas Current Amount Due Paid in Full? [Yes]\nConfirmation Number: [000 000000] \nIf No - Customer Informed of Remaining Balance and Due Date: [No]"},{"title":"Payment Extension","content":"Policy Number: [00 0000 000]\nCustomer Name: XXX\nInquired About: Payment extension\nDid you provide due date and amount due to customer? [Yes]\nAdditional Explanation Provided: [Yes]\nInformation/Advice Provided: XXX\nProvided a 7-day extension until XX/XX/XXXX"}],"activeVariant":0,"x":2,"y":2,"w":63,"h":30,"container":1},{"title":"Change address - Mailing","content":"Name: XXX\nRequested Address Change: [Yes]\nAddress Type: Mailing\nEffective Date: XX/XX/XXXX\nReason for Change: XXX\nUpdated Premium: $XXX\nIf Auto Policy, Was Vehicle Usage Reviewed? [No]\nIf Auto Policy, Was Vehicle Reviewed? [No]\nWas Pre-Complete eSign or Point of Sale required: [No]\nWere Trailing Document(s) discussed? [No]","variants":[{"title":"Change address - Mailing","content":"Name: XXX\nRequested Address Change: [Yes]\nAddress Type: Mailing\nEffective Date: XX/XX/XXXX\nReason for Change: XXX\nUpdated Premium: $XXX\nIf Auto Policy, Was Vehicle Usage Reviewed? [No]\nIf Auto Policy, Was Vehicle Reviewed? [No]\nWas Pre-Complete eSign or Point of Sale required: [No]\nWere Trailing Document(s) discussed? [No]"},{"title":"Change address - All","content":"Name: XXX\nRequested Address Change: [Yes]\nAddress Type: Mailing, Residence, and Garaging\nEffective Date: XX/XX/XXXX\nReason for Change: XXX\nUpdated Premium: $XXX\nIf Auto Policy, Was Vehicle Usage Reviewed? [No]\nIf Auto Policy, Was Vehicle Reviewed? [No]\nWas Pre-Complete eSign or Point of Sale required: [No]\nWere Trailing Document(s) discussed? [No]"}],"activeVariant":0,"x":2,"y":2,"w":59,"h":38,"container":2},{"title":"Reinstatement not eligable","content":"Customer Name: XXX\nReason for Reinstatement:  Doesn’t Qualify for Reinstatement\nIf NB Rejection  Is the Rejection TDOC Related?  [No]\nIf Doesn’t Qualify for Reinstatement  Reason: XXX\nWas the Chat Transferred?  [Yes]\nDepartment Transferred To: Licensed team","variants":null,"activeVariant":0,"x":2,"y":2,"w":68,"h":30,"container":3},{"title":"EZP Enrollment","content":"Name: XXX\nWhat Was the Request: XXX\nWas IPS Messaging Read? [Yes]\nIs There a Balance Due? [Yes]\nIf Yes, Informed Customer of the Remaining Balance and Due Date: [Yes]\nWere Impacts of Adding EZP Discussed? [Yes]","variants":[{"title":"EZP Enrollment","content":"Name: XXX\nWhat Was the Request: XXX\nWas IPS Messaging Read? [Yes]\nIs There a Balance Due? [Yes]\nIf Yes, Informed Customer of the Remaining Balance and Due Date: [Yes]\nWere Impacts of Adding EZP Discussed? [Yes]"},{"title":"RCC","content":"Name: XXX\nPolicy Number: [00 0000 000]\nRequest: XXX\nBalance: $XXX\nImpact: XXX"}],"activeVariant":0,"x":2,"y":2,"w":43,"h":43,"container":4},{"title":"Agent Change","content":"Name: XXX\nRequest: Agency Change\nReason: XXX\nCompleted Request: [Yes]\nPolicy: XXX\nReference Number: XXX","variants":[{"title":"General","content":"Name: XXX\nSubject of Inquiry: XXX\nInformation Provided: XXX\nReference Number: XXX"},{"title":"Agent Change","content":"Name: XXX\nRequest: Agency Change\nReason: XXX\nCompleted Request: [Yes]\nPolicy: XXX\nReference Number: XXX"},{"title":"Refund","content":"Policy: XXX\nName: XXX\nRequested a Refund Due to: XXX\nWSR/Follow-Up Task Submitted: [Yes]\nType of Task Submitted: WSR\nRequired: XXX"},{"title":"Mileage update/Dispute","content":"Name: XXX\nSubject of Inquiry: Mileage Dispute\nInformation Provided: XXX\nVehicle: XXX\nReference: XXX"}],"activeVariant":1,"x":2,"y":2,"w":49,"h":31,"container":5},{"title":"Name update","content":"Name: XXX\nEffective Date: XX/XX/XXXX\nName of Driver/Occupant Being Updated: XXX\nRequest Name Correction: [Yes]\nChange Due to Marital Status: [No]\nMarital Status Updated: [No]\nDriver Removed from Policy: [No]\nDid Premium Change: [No]\nReason: XXX","variants":null,"activeVariant":0,"x":2,"y":2,"w":43,"h":43,"container":6},{"title":"LienHolder/Interested party","content":"Name: XXX\nReason for Update: XXX\nEffective Date: XX/XX/XXXX\nType of 3rd Party: XXX\nMake and Model: XXX\nLender Details: XXX","variants":null,"activeVariant":0,"x":47,"y":2,"w":47,"h":43,"container":6},{"title":"Add Driver","content":"Customer Name: XXX\nName of Driver: XXX\nEffective date: XX/XX/XXXX\nWhat Was Requested: Add Driver\nDriver Usage/Assignment Updated? [No]\nUsage Class: [No]\nDriver Usage/Assignment: N/A\nVehicle/Item Usage: [No]\nWas a coverage change needed: [No]\nWas Pre-Complete eSign or Point of Sale required? [No]\nWere Trailing Document(s) discussed? [No]\nDifference from Previous Premium: $XXX","variants":[{"title":"Add Driver","content":"Customer Name: XXX\nName of Driver: XXX\nEffective date: XX/XX/XXXX\nWhat Was Requested: Add Driver\nDriver Usage/Assignment Updated? [No]\nUsage Class: [No]\nDriver Usage/Assignment: N/A\nVehicle/Item Usage: [No]\nWas a coverage change needed: [No]\nWas Pre-Complete eSign or Point of Sale required? [No]\nWere Trailing Document(s) discussed? [No]\nDifference from Previous Premium: $XXX"},{"title":"Remove a Driver","content":"Name: XXX\nWhat Was Requested: Remove Driver\nEffective Date: XX/XX/XXXX\nName of Driver/Occupant Being Removed: XXX\nType of Update: Remove Driver\nReason: XXX\nWas Driver Eligible to Be Removed? [Yes]\nWas Vehicle Usage Updated? [No]\nWas a Coverage Change Needed? [No]\nDid Premium Change? [Yes]\nIf Yes, \nWas PreComplete eSign or Point of Sale Required? [Yes]\nWere Trailing Documents Discussed? [No]\nIs Proof Required? [Yes]"}],"activeVariant":0,"x":2,"y":2,"w":55,"h":50,"container":7},{"title":"Remove Occupant","content":"Name: XXX\nWhat Was Requested: Remove Driver\nEffective Date: XX/XX/XXXX\nName of Driver/Occupant Being Removed: XXX\nType of Update: Remove Occupant\nReason: XXX\nWas Driver Eligible to Be Removed? [Yes]\nWas Vehicle Usage Updated? [No]\nWas a Coverage Change Needed? [No]\nDid Premium Change? [Yes]\nIf Yes, \nWas PreComplete eSign or Point of Sale Required? [Yes]\nWere Trailing Documents Discussed? [No]\nIs Proof Required? [Yes]","variants":[{"title":"Add Occupant","content":"Customer Name: XXX\nName of Occupant: XXX\nWhat Was Requested: Add Occupant\nWas Dwelling Information Reviewed?  [No]\nWas Coverage Information Reviewed? [No]\nEffective Date: XX/XX/XXXX\nUpdated Premium: $XXX\nWas Pre-Complete eSign or Point of Sale Required?  [No]\nWere Trailing Documents Discussed? [No]\nIf Yes, Which Trailing Documents Were Discussed: [No]\nIf No, Was a Follow-Up Submitted? [No]"},{"title":"Remove Occupant","content":"Name: XXX\nWhat Was Requested: Remove Driver\nEffective Date: XX/XX/XXXX\nName of Driver/Occupant Being Removed: XXX\nType of Update: Remove Occupant\nReason: XXX\nWas Driver Eligible to Be Removed? [Yes]\nWas Vehicle Usage Updated? [No]\nWas a Coverage Change Needed? [No]\nDid Premium Change? [Yes]\nIf Yes, \nWas PreComplete eSign or Point of Sale Required? [Yes]\nWere Trailing Documents Discussed? [No]\nIs Proof Required? [Yes]"}],"activeVariant":1,"x":59,"y":2,"w":57,"h":50,"container":7},{"title":"Update coverage","content":"Name: XXX\nYear/Make/Model of item updated: XXX\nRequested to Update: XXX\nEffective Date: XX/XX/XXXX\nUpdated Premium: $XXX\nWhat was requested match coverage: [No]\nIf yes,\nDid Customer Decline/Remove Any Coverage? [Yes]\nWas Pre-Complete eSign or Point of Sale Required? [No]\nWere Trailing Documents Discussed? [No]","variants":null,"activeVariant":0,"x":96,"y":2,"w":49,"h":43,"container":6},{"title":"Remove","content":"Name: XXX\nRequested Removal Item: XXX\nYear/Make/Model of item removed: XXX\nEffective Date: XX/XX/XXXX\nReason: XXX\nWas Vehicle Usage Reviewed? [No]\nDid Customer Decline/Remove Any Coverages? [No]\nDifference from Current Premium: $XXX\nFor All Other States, Was Customer Informed of Plate/Tag Requirements and Potential Fees? [No]\nWere Trailing Document(s) discussed? [No]\nWas Pre-Complete eSign or Point of Sale required? [No]","variants":[{"title":"Add","content":"Name: XXX\nRequested to Add Vehicle\nYear/Make/Model: XXX\nEffective Date: XX/XX/XXXX\nCustomer Requested Additional Coverage: [No]\nCustomer Declined or Removed Coverages: [No]\nMatched Coverages from Another Vehicle: [Yes]\nIf Yes,  \nDriver Usage/Assignment reviewed?: [No]\nDifference from Current Premium: $XXX\nWere Trailing Document(s) discussed? [No]\nWas Pre-Complete eSign or Point of Sale required? [No]"},{"title":"Update","content":"Customer Name: XXX\nWhat was requested: Update vehicle\nEffective Date: XX/XX/XXXX\nYear/Make/Model of item updated: XXX\nFeature updated: XXX\nDifference from current premium: $XXX\nWas Pre-Complete eSign or Point of Sale required? [No]\nWere Trailing Document(s) discussed? [No]"},{"title":"Remove","content":"Name: XXX\nRequested Removal Item: XXX\nYear/Make/Model of item removed: XXX\nEffective Date: XX/XX/XXXX\nReason: XXX\nWas Vehicle Usage Reviewed? [No]\nDid Customer Decline/Remove Any Coverages? [No]\nDifference from Current Premium: $XXX\nFor All Other States, Was Customer Informed of Plate/Tag Requirements and Potential Fees? [No]\nWere Trailing Document(s) discussed? [No]\nWas Pre-Complete eSign or Point of Sale required? [No]"},{"title":"Suspend","content":"Customer Name: XXX\nWhat Was Requested: Suspend\nEffective Date: XX/XX/XXXX\nYear/Make/Model of Item: XXX\nWas Customer Eligible Based on State Guidelines? [Yes]\nIf Yes, Was Comprehensive Coverage Added? [No] – [Already on policy | Added]\nWas 30-Day Minimum Discussed? [No]\nUpdated Premium: $XXX\nWas Customer Informed of Possible Tag/Plate Requirement and Potential Fees? [No]"},{"title":"Restore","content":"Customer Name: XXX\nWhat was requested: Reinstatement \nEffective date: XX/XX/XXXX\nYear/Make/Model of item: XXX\nDid you match coverage to what vehicle has prior to suspension: [No]\nDid customer decline/remove any coverages: [No]\nWas 30 day minimum discussed: [No]\nUpdated Premium: $XXX"}],"activeVariant":2,"x":2,"y":2,"w":71,"h":50,"container":8},{"title":"Escalation","content":"Customer's Name: XXX\nCustomer's Initial Reason for Calling: XXX\nManager/Leader Requested: XXX\nReason Customer Requested a Manager/Leader: XXX\nName of Leader/Coaching Partner Who Will Take the Escalation: XXX","variants":null,"activeVariant":0,"x":200,"y":2,"w":40,"h":48,"container":-1},{"title":"Discount Applied","content":"Customer Name: XXX\nYear/Make/Model of item updated: XXX\nEffective Date: XX/XX/XXXX\nWhat was requested: Add discount\nUpdated premium: $XXX\nWas Pre-Complete eSign or Point of Sale required? [No]\nWere Trailing Document(s) discussed? [No]","variants":null,"activeVariant":0,"x":200,"y":52,"w":40,"h":39,"container":-1}]},{"name":"What if","description":"These documentations are for What if scenarios, for quotations and stuff.","containers":[{"name":"Vehicle","x":2,"y":2,"w":60,"h":49,"border":"","bg":""},{"name":"Driver / Occupant","x":64,"y":2,"w":45,"h":35,"border":"","bg":""},{"name":"Coverage","x":111,"y":2,"w":56,"h":43,"border":"","bg":""},{"name":"Address","x":64,"y":39,"w":45,"h":35,"border":"","bg":""}],"pages":[{"title":"Remove","content":"Customer Name: XXX\nWhat Was Requested: Remove item\nUpdated Premium: AMT\nYear/Make/Model of the Item to Be Removed:  XXX\nDid You Match Coverage from Another Item? [No]\nDid Customer Request Additional Coverages? [No]\nDid Customer Decline/Remove Any Coverages? [No]\nItem Use Type: [N/A|XXX]\nDid Operator Assignment and Percentage Change? [N/A|XXX]","variants":[{"title":"Add","content":"Customer Name: XXX\nWhat Was Requested: Add item\nUpdated Premium: $XXX\nYear/Make/Model of the Item to Be Added: XXX\nDid You Match Coverage from Another Item? [No]\nDid Customer Request Additional Coverages? [No]\nDid Customer Decline/Remove Any Coverages? [No]\nItem Use Type: [N/A|XXX]\nDid Operator Assignment and Percentage Change? [N/A|XXX]"},{"title":"Replace","content":"Customer Name: XXX\nWhat Was Requested: Replace item\nUpdated Premium: $XXX\nYear/Make/Model of Current Item: XXX\nYear/Make/Model of Replacement Item: XXX\nDid You Match Coverage from Another Item? [Yes]\nDid Customer Request Additional Coverages? [No]\nDid Customer Decline/Remove Any Coverages? [No]\nItem Use Type: [N/A|XXX]\nDid Operator Assignment and Percentage Change? [N/A|XXX]"},{"title":"Remove","content":"Customer Name: XXX\nWhat Was Requested: Remove item\nUpdated Premium: AMT\nYear/Make/Model of the Item to Be Removed:  XXX\nDid You Match Coverage from Another Item? [No]\nDid Customer Request Additional Coverages? [No]\nDid Customer Decline/Remove Any Coverages? [No]\nItem Use Type: [N/A|XXX]\nDid Operator Assignment and Percentage Change? [N/A|XXX]"}],"activeVariant":2,"x":2,"y":2,"w":55,"h":39,"container":0},{"title":"Add Driver","content":"Customer Name: XXX\nWhat Was Requested: Add driver\nUpdated Premium: $XXX\nName of Driver: XXX\nDriver Usage/Assignment Reviewed? [No]\nWas a Coverage Change Needed? [No]","variants":[{"title":"Add Driver","content":"Customer Name: XXX\nWhat Was Requested: Add driver\nUpdated Premium: $XXX\nName of Driver: XXX\nDriver Usage/Assignment Reviewed? [No]\nWas a Coverage Change Needed? [No]"},{"title":"Remove Driver","content":"Customer Name: XXX\nWhat Was Requested: Remove driver\nUpdated Premium: $XXX\nName of Driver: XXX\nDriver Usage/Assignment Reviewed? [No]\nWas a Coverage Change Needed? [No]"}],"activeVariant":0,"x":2,"y":2,"w":40,"h":25,"container":1},{"title":"Coverage","content":"Customer Name: XXX\nWhat Was Requested: XXX\nUpdated Premium: $XXX\nMake and Model: XXX\nDid You Match Coverage with Another Item? [No]\nWhat Coverages Were Updated? XXX\nDid Customer Decline/Remove Any Coverages? [No]","variants":null,"activeVariant":0,"x":2,"y":2,"w":51,"h":33,"container":2},{"title":"Address Change","content":"Customer Name: XXX\nWhat Was Requested: Change address\nUpdated Premium: $XXX\nNew Address: [N/A|XXX]\nIf Auto Policy: [N/A|XXX]\nDriver Usage/Assignment Reviewed? [No]","variants":null,"activeVariant":0,"x":2,"y":2,"w":40,"h":25,"container":3}]}]};
const DOC_LIB=DOC_BOOK.chapters.map((c,i)=>({id:'__doc_'+i+'__',bookId:null,name:c.name,description:c.description||''}));/* the editable template boards: Notations, What if */
const DOC_CHATS_ID='__doc_chats__';
const DOC_CHATS={id:DOC_CHATS_ID,bookId:null,name:'Chats',description:'Up to 3 customers at once. Type the customer name, policy number and effective date once and they fill every matching field. Chats survive a refresh and clear when you close the tab.'};
const DOC_CHAPS=[DOC_CHATS].concat(DOC_LIB);
const isDoc=id=>DOC_CHAPS.some(c=>c.id===id);
function ensureDocs(){/* first run only: fills Documentation. Pages you delete stay deleted */
 if(appData.docSeeded)return;
 if(appData.pages.some(p=>isDoc(p.chapterId))||appData.containers.some(k=>isDoc(k.chapterId))){appData.docSeeded=true;return}
 DOC_BOOK.chapters.forEach((c,i)=>{const cid=DOC_LIB[i].id;
  const kids=(c.containers||[]).map((k,j)=>{const n={id:'k_doc'+i+'_'+j,chapterId:cid,name:k.name,x:k.x,y:k.y,w:k.w,h:k.h,border:k.border||'',bg:k.bg||''};appData.containers.push(n);return n.id});
  (c.pages||[]).forEach((p,j)=>appData.pages.push({id:'p_doc'+i+'_'+j,chapterId:cid,containerId:kids[p.container]||'',title:p.title,content:p.content,variants:p.variants?stripKeys(JSON.parse(JSON.stringify(p.variants))):null,activeVariant:p.activeVariant||0,x:p.x,y:p.y,w:p.w,h:p.h}))});
 appData.docSeeded=true}
function syncPh(){const t=appData.activeChapterId===TOOLS_ID,d=isDoc(appData.activeChapterId),w=!t&&!d;
 [['pt-ws',w],['pt-tools',t],['pt-docs',d]].forEach(([id,on])=>{$(id).classList.toggle('on',on);$(id).setAttribute('aria-pressed',String(on))});
 const k=appData.activeChapterId===DOC_CHATS_ID;/* Chats: + Add becomes + Chat, no boards, no move mode */
 $('paste-main-btn').hidden=k;$('dl-tools-btn').hidden=!t;$('dl-docs-btn').hidden=!d;$('undo-chat-btn').hidden=!k;$('undo-last-btn').hidden=!k;paintTrashBtn();$('paste-main-btn').title=t?'Paste widget':'Paste page, board, chapter or book';$('paste-main-btn').setAttribute('aria-label',$('paste-main-btn').title);$('add-board-btn').style.display=(t||k)?'none':'';$('add-main-btn').textContent=k?'+ Chat':'+ Add';$('edit-toggle').style.display=k?'none':'';
 const sub=$('pt-sub');sub.hidden=!d;sub.innerHTML='';/* second row, only inside Documentation: Notations | What if */
 if(d)DOC_CHAPS.forEach((c,i)=>{if(i)sub.append(el('span','pt-sep'));const b=el('span','pt'+(c.id===appData.activeChapterId?' on':''));b.textContent=c.name;b.setAttribute('role','button');b.tabIndex=0;b.title=c.description;
  b.onclick=()=>openDocChapter(c.id);b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openDocChapter(c.id)}};sub.append(b)});
 syncSnap()}
function goFixed(id){/* opens Tools or a Documentation chapter, remembering the real chapter to come back to */
 if(appData.activeChapterId===id)return;
 if(id===DOC_CHATS_ID&&editMode)setEdit(false,true);
 if(appData.activeChapterId!==TOOLS_ID&&!isDoc(appData.activeChapterId))appData.prevChapterId=appData.activeChapterId;
 appData.activeChapterId=id;persistView();renderChapters();renderHero();renderPages()}
function openTools(){goFixed(TOOLS_ID)}
function openDocs(){ensureDocs();goFixed(DOC_CHATS_ID)}/* Documentation opens on your chats */
function openDocChapter(id){if(!isDoc(id))return;goFixed(id)}
function closeTools(){/* Workspace button: back to the book's own chapters from Tools or Documentation */
 if(appData.activeChapterId!==TOOLS_ID&&!isDoc(appData.activeChapterId))return;
 const ch=appData.chapters.filter(c=>c.bookId===appData.activeBookId),back=ch.find(c=>c.id===appData.prevChapterId);
 appData.activeChapterId=back?back.id:(ch.length?ch[0].id:'');
 persistView();renderChapters();renderHero();renderPages()}
const PAD=2,MIN_PW=20,MIN_PH=10,MIN_BW=30,MIN_BH=20,DEF_PW=40,DEF_BW=52,DEF_BH=38,DEF_MAXH=80,MAX_U=400,MIN_WS=50,PAD_B=12,COLL_BOARD_PX=42,COLL_PAGE_PX=46;/* height of a minimized board / page or widget, in px. Change it here: anything already minimized follows on the next render */
const clamp=(v,a,b)=>Math.min(Math.max(v,a),b);
let appData,fileHandle=null,handleName='';
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function showToast(m){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),2200)}
/* Undo bar: things that clear something (no confirmation) are put back from here. Several in a row stack, newest first; the bar goes away after 8 seconds */
const _undo=[];let _undoT=0;
function showUndo(msg,fn,label,ms){_undo.push({msg,fn,label,ms});paintUndo()}
function paintUndo(){const u=$('undo');clearTimeout(_undoT);if(!_undo.length){u.classList.remove('show');return}
 const e=_undo[_undo.length-1];u.innerHTML='';const s=el('span');s.textContent=e.msg;const b=el('button');b.type='button';b.textContent=e.label||'Undo';
 b.onclick=()=>{if(e.fn()!==false)_undo.pop();paintUndo()};u.append(s,b);u.classList.add('show');_undoT=setTimeout(()=>{_undo.length=0;paintUndo()},e.ms||8000)}
let _pT=0,_pD=false;
let storageWarning=false;
function flushLocal(){clearTimeout(_pT);if(!_pD||window.__noFlush)return;try{localStorage.setItem('paano_ba_yan_data',JSON.stringify(appData));_pD=false;storageWarning=false}catch(e){if(!storageWarning){storageWarning=true;showToast('Device storage is full or blocked. Export a backup in Settings to keep your changes.')}}}
function persistView(){_pD=true;clearTimeout(_pT);_pT=setTimeout(flushLocal,400)}/* view-only changes (which book, chapter or variant is open): kept on this device, never synced */
function persistLocal(){persistView();if(window.onPersist)window.onPersist()}
addEventListener('pagehide',flushLocal);addEventListener('beforeunload',flushLocal);document.addEventListener('visibilitychange',()=>{if(document.hidden)flushLocal()});
function hex(v){return /^#[0-9a-f]{6}$/i.test(v||'')?String(v).toLowerCase():''}
function load(data){let s=null;if(data===undefined)try{s=localStorage.getItem('paano_ba_yan_data')}catch(e){}
 try{appData=data!==undefined?structuredClone(data):s?JSON.parse(s):structuredClone(INITIAL_DATA)}catch(e){appData=structuredClone(INITIAL_DATA)}
 if(!appData||typeof appData!=='object'||Array.isArray(appData))appData=structuredClone(INITIAL_DATA);
 ['books','chapters','pages'].forEach(k=>{appData[k]=(Array.isArray(appData[k])?appData[k]:[]).filter(x=>x&&typeof x==='object')});
 appData.containers=Array.isArray(appData.containers)?appData.containers:[];/* older saves have none */
 appData.folders=(Array.isArray(appData.folders)?appData.folders:[]).filter(f=>f&&typeof f==='object'&&typeof f.id==='string'&&typeof f.bookId==='string').map(f=>({id:f.id,bookId:f.bookId,parentId:typeof f.parentId==='string'?f.parentId:'',name:String(f.name||'Folder').slice(0,60),open:f.open!==false}));
 {const bs=new Set(appData.books.map(b=>b.id)),fm=new Map();appData.folders=appData.folders.filter(f=>bs.has(f.bookId));appData.folders.forEach(f=>fm.set(f.id,f));
  appData.folders.forEach(f=>{const p=fm.get(f.parentId);if(!p||p.bookId!==f.bookId||p===f)f.parentId=''});
  appData.folders.forEach(f=>{let n=f,k=0;while(n&&n.parentId&&k++<30)n=fm.get(n.parentId);if(k>=30)f.parentId=''});/* no loops */
  appData.chapters.forEach(c=>{const f=fm.get(c.folderId);if(!f||f.bookId!==c.bookId)c.folderId=''})}
 if((appData.layoutVer||0)<3){/* older saves kept board geometry in pixels */
  appData.containers.forEach(c=>{c.x=(+c.x||0)/GRID;c.y=(+c.y||0)/GRID;c.w=(+c.w||420)/GRID;c.h=(+c.h||300)/GRID;c.mig=true})}
 appData.containers.forEach(c=>{c.name=String(c.name||'Board');c.x=num(c.x);c.y=num(c.y);c.w=Math.max(MIN_BW,num(c.w)||DEF_BW);c.h=c.collapsed&&c.expandedHeight>0?COLL_BOARD_PX/GRID:Math.max(MIN_BH,num(c.h)||DEF_BH);c.border=hex(c.border);c.bg=hex(c.bg)});
 appData.pages.forEach(p=>{p.x=num(p.x);p.y=num(p.y);p.w=num(p.w);p.h=num(p.h);if(p.w!==undefined)p.w=Math.max(MIN_PW,p.w);if(p.h!==undefined)p.h=Math.max(MIN_PH,p.h);p.containerId=p.containerId||''});
 ensureTools();ensureDocs();
 appData.pages.forEach(p=>{if(p.key&&Array.isArray(p.variants)&&p.variants.length){const i=Number.isInteger(p.activeVariant)&&p.variants[p.activeVariant]?p.activeVariant:0;if(p.variants[i]&&!p.variants[i].key)p.variants[i].key=p.key;delete p.key}});
 appData.layoutVer=3;
 appData.breaks=Object.assign({earlyLimit:20,active:false},appData.breaks||{});/* break schedule + reminder minutes (used by the island) */
 appData.pages=appData.pages.filter(p=>!(p.isWidget&&p.widgetType==='clock'));/* the Live Clock tool was removed */
 const oldW=appData.pages.filter(p=>p.isWidget&&p.widgetType==='schedule');/* the Smart Schedule widget now lives inside the island: migrate it once */
 if(oldW.length){const o=(oldW.find(p=>p.scheduleSettings&&p.scheduleSettings.active)||oldW[0]).scheduleSettings||{};
  if(!appData.breaks.active&&o.active)Object.assign(appData.breaks,{b1:o.b1||'',lunch:o.lunch||'',b2:o.b2||'',active:true});
  appData.pages=appData.pages.filter(p=>!(p.isWidget&&p.widgetType==='schedule'))}
 if(!appData.books.length)appData.books=[{id:'b_'+Date.now(),name:'Notes'}];
 if(!appData.books.find(b=>b.id===appData.activeBookId))appData.activeBookId=appData.books[0].id;
 appData.settings=Object.assign({mode:'auto',accent:'Purple',title:DEF_NAME,snap:true},appData.settings||{})}
/* website name */
function siteName(){return String(appData.settings.title||'').trim()||DEF_NAME}
function fileName(){return siteName().replace(/[\\/:*?"<>|]/g,'').replace(/\s+/g,' ').trim().replace(/[. ]+$/,'')||'paano_ba_yan'}
function applySiteName(fill){const n=siteName();$('brand').textContent=n;$('brand').title=n;document.title=n;if(fill){$('site-name-input').value=n;const a=$('agent-name-input');if(a){a.value=(appData.settings&&appData.settings.agentName)||'';a.placeholder='Ataraxia'}if(window.paintNewChatKey)window.paintNewChatKey();if(window.paintNavKeys)window.paintNavKeys();if(window.paintCopyFill)window.paintCopyFill();if(window.paintCkLock)window.paintCkLock();if(window.paintDocSkipOpen)window.paintDocSkipOpen()}}
/* theme */
function applyTheme(){const s=appData.settings,r=document.documentElement;
 const dark=s.mode==='dark'||s.mode==='black'||(s.mode==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches);
 r.classList.toggle('dark',dark);r.classList.toggle('black',s.mode==='black');r.style.setProperty('--h',ACCENTS[s.accent]||257);
 $('modes').innerHTML='';for(const k in MODES){const b=el('button',k===s.mode?'on':'',MODES[k]);b.onclick=()=>{s.mode=k;persistLocal();applyTheme()};$('modes').appendChild(b)}
 $('accents').innerHTML='';for(const k in ACCENTS){const b=el('button',k===s.accent?'on':'');b.style.setProperty('--c',ACCENTS[k]);b.title=k;b.setAttribute('aria-label',k);b.onclick=()=>{s.accent=k;persistLocal();applyTheme()};$('accents').appendChild(b)}
 if(window.applyCustom)applyCustom(s.theme)}
/* render */
function renderAll(){renderBooks();renderChapters();renderHero();renderPages()}
function keepVisible(box){const a=box.querySelector('.on');if(a)box.scrollLeft=a.offsetLeft-box.clientWidth/2+a.offsetWidth/2}
function renderBooks(){const c=$('books');c.innerHTML='';
 appData.books.forEach(b=>{const on=b.id===appData.activeBookId,t=el('div','tab'+(on?' on':''));t.dataset.id=b.id;
  const btn=el('button','tab-btn');btn.type='button';btn.textContent=b.name;btn.setAttribute('aria-current',on?'page':'false');btn.onclick=()=>selectBook(b.id);t.append(btn);
  if(on){const e=el('button','ib',ic('pen'));e.type='button';e.title='Edit book';e.setAttribute('aria-label','Edit book '+b.name);e.onclick=ev=>{ev.stopPropagation();openEditBookModal(b.id)};t.append(e)}
  c.append(t)});keepVisible(c)}
/* remembered spot per book: the chapter you were on and exactly where you were scrolled (kept on this device) */
const VIEW_KEY='ataraxia_view';
let viewMem={};try{viewMem=JSON.parse(localStorage.getItem(VIEW_KEY)||'{}')||{}}catch(e){viewMem={}}
function saveViewMem(){try{localStorage.setItem(VIEW_KEY,JSON.stringify(viewMem))}catch(e){}}
function captureView(bookId){/* read the live screen: page scroll, sideways scroll, chapter list scroll and every page/board that is scrolled inside */
 const M=document.querySelector('main'),W=$('ws'),inner={};
 W.querySelectorAll('[data-pid]>.cc,[data-pid]>.ck-stage>.ck-front>.cc').forEach(n=>{if(n.scrollTop)inner['p:'+n.closest('[data-pid]').dataset.pid]=n.scrollTop});
 W.querySelectorAll('[data-cid]>.cin').forEach(n=>{if(n.scrollTop)inner['c:'+n.parentNode.dataset.cid]=n.scrollTop});
 viewMem[bookId]={ch:appData.activeChapterId,top:M.scrollTop,left:W.scrollLeft,side:$('chs').scrollTop,inner};saveViewMem()}
function restoreView(v){/* v = null puts a book you have not opened yet back at the top */
 v=v||{};const M=document.querySelector('main'),W=$('ws'),inn=v.inner||{};
 M.scrollTop=v.top||0;W.scrollLeft=v.left||0;if(v.side!=null)$('chs').scrollTop=v.side;
 W.querySelectorAll('[data-pid]>.cc,[data-pid]>.ck-stage>.ck-front>.cc').forEach(n=>{const y=inn['p:'+n.closest('[data-pid]').dataset.pid];if(y)n.scrollTop=y});
 W.querySelectorAll('[data-cid]>.cin').forEach(n=>{const y=inn['c:'+n.parentNode.dataset.cid];if(y)n.scrollTop=y})}
function selectBook(id){if(id===appData.activeBookId)return;/* clicking the book you are already on changes nothing */
 const old=appData.activeBookId;if(appData.books.some(b=>b.id===old))captureView(old);/* remember where you were before leaving */
 appData.activeBookId=id;const ch=appData.chapters.filter(c=>c.bookId===id),v=viewMem[id],keep=v&&ch.find(c=>c.id===v.ch);
 appData.activeChapterId=keep?keep.id:(ch.length?ch[0].id:'');/* back to the chapter you left, else the first one */
 persistView();renderAll();restoreView(keep?v:null)}
function keepVisibleV(box){const a=box.querySelector('.on');if(!a)return;const t=a.offsetTop,b=t+a.offsetHeight;if(t<box.scrollTop)box.scrollTop=t-4;else if(b>box.scrollTop+box.clientHeight)box.scrollTop=b-box.clientHeight+4}
const FLD_SVG={c:'<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',o:'<svg viewBox="0 0 24 24"><path d="M3 18V7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v2"/><path d="M3 18l2.4-7.2A2 2 0 0 1 7.3 9.4H21a1 1 0 0 1 1 1.3l-2.2 6.6A2 2 0 0 1 17.9 19H5a2 2 0 0 1-2-1z"/></svg>'};
const GRIP_SVG='<svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>';
const fById=id=>appData.folders.find(f=>f.id===id);
const FLD_MAX=4;/* folders can sit 4 levels deep */
function fLevel(id){let n=0,f=fById(id);while(f&&n<30){n++;f=fById(f.parentId)}return n}
function revealChapter(id){/* open every folder around a chapter so it is visible in the sidebar */
 const c=appData.chapters.find(x=>x.id===id);let f=c&&fById(c.folderId),n=0,ch=false;while(f&&n++<30){if(!f.open){f.open=true;ch=true}f=fById(f.parentId)}if(ch)persistLocal();return ch}
function newFolder(pid){const bid=appData.activeBookId;if(!appData.books.some(b=>b.id===bid))return;
 if(pid&&fLevel(pid)>=FLD_MAX){showToast('Folders can go '+FLD_MAX+' levels deep.');return}
 const f={id:'f_'+rid(),bookId:bid,parentId:pid||'',name:'New folder',open:true};appData.folders.push(f);const p=pid&&fById(pid);if(p)p.open=true;
 persistLocal();renderChapters();startFolderRename(f.id)}
function startFolderRename(id){const nm=$('chs').querySelector('.fld-row[data-fid="'+id+'"] .fld-nm'),f=fById(id);if(!nm||!f)return;
 const i=document.createElement('input');i.type='text';i.className='fld-in';i.maxLength=60;i.value=f.name;i.setAttribute('aria-label','Folder name');nm.textContent='';nm.append(i);i.focus();i.select();
 let done=false;const fin=ok=>{if(done)return;done=true;if(ok){const v=i.value.trim();if(v&&v!==f.name){f.name=v.slice(0,60);persistLocal()}}renderChapters()};
 i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')fin(true);else if(e.key==='Escape')fin(false)};i.onblur=()=>fin(true);i.onclick=e=>e.stopPropagation()}
async function deleteFolder(id){const f=fById(id);if(!f)return;
 if(!await askConfirm('Delete the folder \u201c'+f.name+'\u201d? Everything inside moves up one level.','Delete folder'))return;
 appData.folders.forEach(x=>{if(x.parentId===id)x.parentId=f.parentId||''});appData.chapters.forEach(c=>{if(c.folderId===id)c.folderId=f.parentId||''});
 appData.folders=appData.folders.filter(x=>x.id!==id);persistLocal();renderChapters();showToast('Folder deleted. Its contents moved up one level.')}
function moveChapter(cid,fid){const c=appData.chapters.find(x=>x.id===cid);if(!c)return;c.folderId=fid||'';const f=fid&&fById(fid);if(f)f.open=true;persistLocal();renderChapters()}
function pickFolder(cid,x,y){closeMenus();let m=$('menu-context');if(!m)return;m.innerHTML='';const lab=el('div','menu-label');lab.textContent='Move to folder';m.append(lab);
 const add=(name,d,fid)=>{const b=el('button','mi');b.type='button';b.style.paddingLeft=(12+d*14)+'px';b.textContent=name;b.onclick=()=>{closeMenus();moveChapter(cid,fid)};m.append(b)};
 add('Top level',0,'');const walk=(pid,d)=>appData.folders.filter(f=>f.bookId===appData.activeBookId&&f.parentId===pid).forEach(f=>{add(f.name,d,f.id);walk(f.id,d+1)});walk('',1);
 m.classList.add('show');placeMenu(m,x,y)}
function renderChapters(){const c=$('chs'),st=c.scrollTop,bid=appData.activeBookId;c.innerHTML='';
 const chs=appData.chapters.filter(x=>x.bookId===bid),fls=appData.folders.filter(f=>f.bookId===bid);
 if(!chs.length&&!fls.length){c.append(el('div','empty','No chapters yet. Add one with + Chapter, or right-click here for a folder.'));return}
 const hasOn=id=>chs.some(x=>(x.folderId||'')===id&&x.id===appData.activeChapterId)||fls.some(f=>f.parentId===id&&hasOn(f.id));
 const chRow=x=>{const b=el('button','chip-ch'+(x.id===appData.activeChapterId?' on':''));const nm=el('span','');nm.textContent=x.name;nm.style.flex='1';nm.style.minWidth='0';b.append(nm);b.dataset.id=x.id;b.title=x.name;
  const g=el('span','cgrip',GRIP_SVG);g.title='Drag to reorder, or into a folder';b.prepend(g);b.onclick=()=>{appData.activeChapterId=x.id;persistView();renderChapters();renderHero();renderPages()};return b};
 const build=(pid,host)=>{fls.filter(f=>f.parentId===pid).forEach(f=>{const w=el('div','fld'+(f.open?' open':'')+(hasOn(f.id)?' has-on':'')),h=el('div','fld-row');h.dataset.fid=f.id;h.title=f.name;h.tabIndex=0;
   const ic=el('span','fld-ic cgrip',f.open?FLD_SVG.o:FLD_SVG.c);ic.title='Drag to move this folder';const nm=el('span','fld-nm');nm.textContent=f.name;
   h.append(el('span','fld-chev','<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>'),ic,nm);
   const tg=()=>{f.open=!f.open;persistLocal();renderChapters()};h.onclick=tg;h.onkeydown=e=>{if(e.target===h&&(e.key==='Enter'||e.key===' ')){e.preventDefault();tg()}};
   w.append(h);if(f.open){const k=el('div','fld-kids');build(f.id,k);if(!k.children.length){const em=el('div','empty');em.textContent='Empty folder';k.append(em)}w.append(k)}host.append(w)});
  chs.filter(x=>(x.folderId||'')===pid).forEach(x=>host.append(chRow(x))); [...host.children].map((n,i)=>({n,i,o:(n.classList.contains('fld')?fls.find(f=>f.id===n.firstElementChild.dataset.fid):chs.find(c=>c.id===n.dataset.id))?.navOrder})).sort((a,b)=>(a.o??a.i)-(b.o??b.i)).forEach(x=>host.append(x.n))};
 build('',c);c.scrollTop=st;keepVisibleV(c)}
function curChap(){if(appData.activeChapterId===TOOLS_ID)return TOOLS_CHAP;const d=DOC_CHAPS.find(c=>c.id===appData.activeChapterId);if(d)return d;return appData.chapters.find(c=>c.id===appData.activeChapterId&&c.bookId===appData.activeBookId)}
function renderHero(){const c=curChap(),a=$('hacts');a.innerHTML='';syncPh();
 if(c&&c.id===TOOLS_ID){const n=appData.pages.filter(p=>p.chapterId===TOOLS_ID).length;
  $('hc').textContent=n+(n===1?' widget':' widgets');$('ht').textContent='Tools';$('hd').textContent=c.description;$('hd').style.display='';
  return}
 if(!c){$('hc').textContent=(appData.books.find(b=>b.id===appData.activeBookId)||{}).name||'';$('ht').textContent='No chapter selected';$('hd').textContent='Add a chapter to start collecting your pages.';$('hd').style.display='';return}
 if(c.id===DOC_CHATS_ID){$('hc').textContent=chats.length+' of '+CHAT_MAX+' chats open';$('ht').textContent='Chats';$('hd').textContent=c.description;$('hd').style.display='';return}
 const n=appData.pages.filter(p=>p.chapterId===c.id).length;
 $('hc').textContent=n+(n===1?' page':' pages');$('ht').textContent=c.name;$('hd').textContent=c.description||'';$('hd').style.display=c.description?'':'none';
 if(isDoc(c.id))return;/* fixed chapters: nothing to rename, copy or delete */
 const e=el('button','btn xs fill','Edit info');e.onclick=openEditChapterModal;a.append(e);
 if(c.referenceLink&&c.referenceLink.trim()){let u=c.referenceLink.trim();if(!/^https?:\/\//i.test(u))u='https://'+u;const l=el('a','btn xs out',ic('link')+'<span></span>');l.lastChild.textContent='Reference';l.href=u;l.target='_blank';l.rel='noopener';a.append(l)}
 const dd=el('div','dd'),db=el('button','ib sm',ic('dots')),m=el('div','menu');m.id='menu-ch';db.title='More';db.setAttribute('aria-label','More chapter actions');db.onclick=ev=>{ev.stopPropagation();toggleDropdown('ch',db)};
 const pp=el('button','mi',ic('paste')+'Paste page here');pp.title='Paste a copied page into this chapter';pp.onclick=()=>startPaste('page');
 const cc=el('button','mi',ic('copy')+'Copy chapter');cc.title='Copy this chapter and its pages so you can paste it into any book';cc.onclick=()=>copyChapterData(c.id);
 const du=el('button','mi',ic('dup')+'Duplicate chapter');du.onclick=()=>duplicateChapter(c.id);
 const de=el('button','mi del',ic('trash')+'Delete chapter');de.onclick=()=>deleteChapter(c.id);
 m.append(pp,cc,du,de);dd.append(db,m);a.append(dd)}
/* pages + board */
function getCons(){return appData.containers.filter(c=>c.chapterId===appData.activeChapterId)}
const RZ=['n','s','e','w','ne','nw','se','sw'];
function addHandles(host){RZ.forEach(d=>{const r=el('div','rz '+d);r.dataset.d=d;r.setAttribute('aria-hidden','true');host.append(r)})}

function switchHubTab(tab) {
  $('hub-view-page').style.display = tab === 'page' ? 'block' : 'none';$('hub-view-widget').style.display = tab === 'widget' ? 'block' : 'none';
  document.querySelectorAll('#add-hub-modal .stabs button').forEach(b => {
    const on = b.textContent.toLowerCase().includes(tab);
    b.classList.toggle('on', on);
    b.setAttribute('aria-selected', String(on));
  });
}

// ================= SMART ISLAND =================
// Tunable values for the island UI/UX. Change them here; nothing else needs touching.
const ISLAND_UI = {
  tz: 'Asia/Manila',                         // clock timezone (PH time, always)
  shiftHours: 9,                             // length of a shift. Breaks are placed inside [Start shift, Start shift + this]; a break outside that window is listed but never alerts
  alarmMs: 60000,                           // alarm once this long before a tagged break ends / before a scheduled break starts
  lateAfterMs: 3 * 60000,                    // a due-but-untagged break turns from yellow to red after this long
  flashMs: 3000,                             // how long the "Too early" message stays before the schedule view returns
  tooEarlyMsg: 'Too early, Ano ka TL?',      // shown when tagging earlier than the "early limit" setting
  noScheduleMsg: 'Send this week\u2019s schedule',// pill text while there is no schedule (it keeps asking: first start-up, and again once every imported day is finished)
  askWeekMsg: 'Paste this week\u2019s schedule from the scheduler.', // line above the paste box in the island panel
  otMsg: 'Overtime',                         // pill text once your scheduled shift end has passed (the island splits: counter + End shift)
  noShiftMsg: 'No shift today',                 // pill text when the week is loaded but nothing is scheduled for today
  notStartedMsg: 'Shift not started',        // pill text while a schedule is set but Start shift has not been pressed yet
  shiftOverMsg: 'Shift over',                // pill text once the shift window has run out (press End shift)
  allDoneMsg: 'All breaks done',             // pill text once every break of the shift is finished
  overbreakDropMs: 5 * 60000,                // an overbreak that runs longer than this just goes away and the island returns to normal
  preMin: 10,                                // yellow outline + countdown this many minutes before a break / lunch starts
  types: {                                   // every kind of schedule entry. len = fixed length, lead = "be back by" this many minutes before it ends (the reminder pops up then)
    break: { label: 'Break', len: 15, lead: 2 },
    lunch: { label: 'Lunch', len: 60, lead: 5 },
    other: { label: 'Other', len: 15, lead: 0 }   // meetings, training, ...: length is set per entry
  },
  customDefaultMin: 5,                       // default minutes in the custom tag box
  onBreakLabel: 'Minutes left in ',          // pill text while on a break/lunch/meeting/custom tag (state 2): this + the schedule's own name, e.g. "Minutes left in Meeting"
  overLabel: 'Overbreak'                     // pill text when past the allowed break time (state 4)
};
const _p2 = n => String(n).padStart(2, '0');
const _bell = '<svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"></path></svg>';

// The schedule is typed as plain times of day ("12:00 AM - 12:15 AM") in appData.breaks (see load()).
// Those times only become real moments once you press Start shift: each one is placed on the FIRST time that clock time
// comes round at/after the shift start, so a 10 PM shift treats 12:00 AM as tonight's midnight and 4:00 AM as the next morning, never as "already passed".
// The shift's progress (start, tagged, done) lives in localStorage and belongs to the SHIFT, not the calendar day, so it survives midnight.
// The UI only reads the "vm" (view-model) that evaluate() builds.
/* ---- SCHEDULE DATA SHAPE (what the island reads; a future importer/widget only has to produce this) ----
   appData.breaks = { active: bool, earlyLimit: min, items: [ item, ... ] }
   item = { iid: 'unique id', name: 'Lunch', type: 'break' | 'lunch' | 'other',
            start: '12:00 PM' (or bare '12:00' = AM/PM worked out from the shift start),
            len: minutes (optional, default comes from ISLAND_UI.types), lead: minutes before the end you must be back (optional),
            day: ['mon'] | ['2026-10-21'] (optional: only on that shift day; none = every shift), note: 'text' (optional) }
   appData.breaks.days = [{ iso: '2026-10-21', start: ms, end: ms }] = the shifts an import covers (real moments). When every one of them has ended the island clears the
   imported entries and asks for the next week's schedule. Pass them as importItems(list, { replace, days }). ScheduleImporter.sendToIsland() does all of this.
   Use SmartScheduleManager.importItems([...raw entries...], { replace }) - it accepts loose input (start as '1000', '10:00 AM', 600 minutes;
   an 'end' instead of 'len'; day names in any case) and returns { added, skipped: [{ index, reason }] }. */
/* ---- alarm: one short 3-beep pattern. If the page is in the background, or the browser has not allowed sound yet, the tab title flashes too ---- */
const AlarmSound = {
  ctx: null, _ft: 0, _base: '',
  unlock() { try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; if (!this.ctx) this.ctx = new C(); if (this.ctx.state === 'suspended') this.ctx.resume(); } catch (e) {} },
  ready() { return !!this.ctx && this.ctx.state === 'running'; },
  beep() { if (!this.ready()) return false; const c = this.ctx, t0 = c.currentTime + 0.03;
    [[0, 880], [0.3, 880], [0.6, 1175]].forEach(([o, f]) => { const os = c.createOscillator(), g = c.createGain(); os.type = 'sine'; os.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + o); g.gain.exponentialRampToValueAtTime(0.4, t0 + o + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + o + 0.24);
      os.connect(g); g.connect(c.destination); os.start(t0 + o); os.stop(t0 + o + 0.26); });
    return true; },
  flash(msg) { clearInterval(this._ft); const base = this._base || (this._base = document.title); let on = false, n = 0;
    this._ft = setInterval(() => { on = !on; document.title = on ? msg : base; if (++n > 60 || (!document.hidden && n > 6)) { clearInterval(this._ft); document.title = base; this._base = ''; } }, 700); },
  fire(msg, tab) { const played = this.beep(); if (!played || document.hidden) this.flash(tab || msg); } /* tab = the short text shown in the browser tab (no emoji); msg is the toast */
};
['pointerdown', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, () => { if (!AlarmSound.ready()) AlarmSound.unlock(); }, true)); /* any click or key on the page lets the browser play the alarm */

window.SmartScheduleManager = {
  isActive: false, config: null, state: null, level: '', currentStatus: 'idle', currentBreakName: null, activeBreak: null,
  open: '',          // island expansion: '' collapsed | 'alert' | 'panel' (schedule) | 'edit' (schedule editor) | 'back'
  acked: '', autoFor: '', remindFor: '', _phase: '', flash: '', flashT: 0, err: '', errSeen: false, _bk: '', _openB: [], _sched: [], _shiftEnd: 0, _over: false, _bl: null,

  cfg() { const d = window.appData || appData, c = d.breaks || (d.breaks = { items: [], earlyLimit: 20, active: false }); this.migrate(c); if (!Array.isArray(c.days)) c.days = []; if (!c.auto || typeof c.auto !== 'object') c.auto = { on: false, start: false, end: false }; return c; },
  autoOn(k) { const a = this.cfg().auto; return !!(a && a.on && a[k]); }, // automatic tagging: k = 'start' (incoming break) or 'end' (break almost over)
  migrate(c) { /* older saves kept three fixed fields (b1 / lunch / b2): turn them into list entries once */
    if (Array.isArray(c.items)) return; c.items = [];
    [['b1', '1st Break', 'break'], ['lunch', 'Lunch', 'lunch'], ['b2', '2nd Break', 'break']].forEach(([k, name, type]) => { const t = this.parseTime(c[k]); if (t) c.items.push({ iid: name, name, type, start: this.fmtTime(t) }); delete c[k]; });
  },
  sync() { this.config = this.cfg(); this.isActive = !!this.config.active; return this.isActive; },
  updateConfig() { this.evaluate(); }, deactivate() { this.evaluate(); }, refreshDots() {},
  syncNote(t) { if (t) { if (!this.errSeen) this.err = t; } else this.err = ''; this.evaluate(); }, // sync error: shown on the pill until tapped (first start-up only)

  /* ---- time helpers (all PH time) ---- */
  dayOf(ts) { return new Intl.DateTimeFormat('en-CA', { timeZone: ISLAND_UI.tz }).format(new Date(ts)); }, // "YYYY-MM-DD" of the PH calendar day that ts falls on
  addDays(day, n) { const [y, m, d] = day.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, d + n)); return t.getUTCFullYear() + '-' + _p2(t.getUTCMonth() + 1) + '-' + _p2(t.getUTCDate()); },
  todAt(day, min) { return wallToUtc(day + 'T' + _p2(Math.floor(min / 60)) + ':' + _p2(min % 60), ISLAND_UI.tz); }, // PH clock time (minutes since midnight) on a PH day -> real instant
  todFmt(min, amb) { return this.fmtTime({ min, amb }); },
  phFmt(ts) { return new Date(ts).toLocaleTimeString('en-US', { timeZone: ISLAND_UI.tz, hour: 'numeric', minute: '2-digit' }); },
  phHM() { const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: ISLAND_UI.tz, hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(new Date()).forEach(x => { p[x.type] = x.value; }); return [p.hour, p.minute, p.dayPeriod || '']; },
  /* ---- reading times ---- */
  parseTime(raw) { /* "1000" "10:00" "930" "9:30 pm" "2200" "10a" -> { min, amb }. amb = no AM/PM given and it could be either (the shift start decides). Only the FIRST time in the text is read */
    const m = String(raw == null ? '' : raw).toUpperCase().match(/(?:^|[^\d:])(\d{1,2})(?::?(\d{2}))?\s*(?:([AP])\.?M?\.?)?(?![\w:])/); if (!m) return null;
    const h = parseInt(m[1], 10), mi = parseInt(m[2] || '0', 10); if (mi > 59) return null;
    if (m[3]) { if (h < 1 || h > 12) return null; return { min: (h % 12) * 60 + mi + (m[3] === 'P' ? 720 : 0), amb: false }; }
    if (h > 23) return null; if (h === 0 || h >= 13) return { min: h * 60 + mi, amb: false };
    return { min: (h % 12) * 60 + mi, amb: true };
  },
  parseStart(raw) { const t = this.parseTime(raw); return t ? t.min : null; },
  fmtTime(t) { const h = Math.floor(t.min / 60), mm = _p2(t.min % 60); return (h % 12 || 12) + ':' + mm + (t.amb ? '' : h < 12 ? ' AM' : ' PM'); },
  autoTime(v, inputType) { /* typing "1000" shows "10:00", "930" shows "9:30"; add a or p for AM / PM. Never reformats while deleting */
    if (/^delete/.test(inputType || '')) return v;
    const m = String(v).match(/^\s*(\d[\d:]*)\s*([apAP])?[mM]*\s*$/); if (!m) return v;
    let t = m[1]; const dg = t.replace(/:/g, '');
    if (t.includes(':')) { if (/^\d:\d{3}$/.test(t)) t = t[0] + t[2] + ':' + t.slice(3); } else if (dg.length >= 3 && dg.length <= 4) t = dg.slice(0, -2) + ':' + dg.slice(-2);
    return t + (m[2] ? ' ' + m[2].toUpperCase() + 'M' : '');
  },
  /* ---- schedule entries (flexible input) ---- */
  newId() { return 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); },
  guessType(name) { return /lunch|dinner|meal/i.test(name) ? 'lunch' : !name || /break/i.test(name) ? 'break' : 'other'; },
  normDays(raw) { /* 'Mon, Wed' / ['friday'] / '2026-10-21' -> ['mon','wed']; undefined = every day; null = not understood */
    if (raw == null || raw === '') return undefined; const out = [];
    for (const p of [].concat(raw).flatMap(x => String(x).split(/[,&\/;]|\band\b/i)).map(x => x.trim().toLowerCase()).filter(Boolean)) {
      if (/^(daily|every ?day|all|any)$/.test(p)) return undefined;
      if (/^\d{4}-\d{2}-\d{2}$/.test(p)) out.push(p); else { const m = p.match(/^(mon|tue|wed|thu|fri|sat|sun)/); if (!m) return null; out.push(m[1]); }
    }
    return out.length ? out : undefined;
  },
  normalizeItem(raw) { /* loose entry -> clean item, or { err } */
    if (!raw || typeof raw !== 'object') return { err: 'not a schedule entry' };
    const types = ISLAND_UI.types, name = String(raw.name || raw.label || raw.title || '').trim().slice(0, 40), want = String(raw.type || '').toLowerCase();
    const type = types[want] ? want : this.guessType(name), T = types[type];
    const tm = v => v == null || v === '' ? null : typeof v === 'number' ? { min: ((Math.round(v) % 1440) + 1440) % 1440, amb: false } : this.parseTime(v);
    const st = tm(raw.start); if (!st) return { err: 'use a start time like 1000 or 10:00 AM' };
    let len = Math.round(+raw.len || +raw.length || +raw.minutes || 0); const en = tm(raw.end);
    if (!len && en) { let best = 0; (st.amb ? [st.min, st.min + 720] : [st.min]).forEach(a => (en.amb ? [en.min, en.min + 720] : [en.min]).forEach(b => { const d = (((b - a) % 1440) + 1440) % 1440; if (d > 0 && (!best || d < best)) best = d; })); len = best; }
    if (len) len = Math.min(Math.max(len, 1), 480);
    const dy = this.normDays(raw.day != null ? raw.day : raw.days); if (dy === null) return { err: 'day not understood' };
    const lead = raw.lead == null || raw.lead === '' || isNaN(+raw.lead) ? undefined : Math.min(Math.max(Math.round(+raw.lead), 0), 60), note = String(raw.note || '').trim().slice(0, 200);
    const it = { iid: String(raw.iid || raw.id || this.newId()), name: name || T.label, type, start: this.fmtTime(st) };
    if (len) it.len = len; if (lead !== undefined) it.lead = lead; if (dy) it.day = dy; if (note) it.note = note;
    return { item: it };
  },
  importItems(list, opts) { /* the entry point for pasted / parsed schedules. opts.replace = drop what is there first */
    opts = opts || {}; const c = this.cfg(), skipped = [], good = [];
    (Array.isArray(list) ? list : []).forEach((raw, i) => { const n = this.normalizeItem(raw); if (n.err) skipped.push({ index: i, reason: n.err }); else good.push(n.item); });
    const cur = opts.replace ? [] : (c.items || []).slice();
    good.forEach(it => { const j = cur.findIndex(x => x.iid === it.iid); if (j > -1) cur[j] = it; else cur.push(it); });
    if (Array.isArray(opts.days)) { const ds = opts.replace ? [] : c.days.slice(); opts.days.forEach(d => { if (!d || !d.iso || !(+d.end > 0)) return; const r = { iso: String(d.iso), start: +d.start || 0, end: +d.end }, j = ds.findIndex(x => x.iso === r.iso); if (j > -1) ds[j] = r; else ds.push(r); }); c.days = ds.sort((a, b) => a.start - b.start); } else if (opts.replace) c.days = [];
    if (opts.replace) { const keep = c.days.map(x => x.iso); Object.keys(c.ot || {}).forEach(k => { if (!keep.includes(k)) delete c.ot[k]; }); } this._dc = null; /* overtime of days that are no longer loaded goes too */
    c.items = cur; c.active = cur.length > 0; this._bl = null; this._bk = ''; persistLocal(); this.evaluate(); this.warnOutside();
    return { added: good.length, skipped };
  },
  getItems() { return (this.cfg().items || []).map(x => Object.assign({}, x)); },
  /* ---- the imported week ---- */
  weekInfo(now) { /* n = imported shifts, done = every one of them has ended, next = the first one still to come */
    const ds = this.cfg().days || []; if (!ds.length) return { n: 0, done: false, next: null };
    return { n: ds.length, done: ds.every(x => now >= x.end), next: ds.filter(x => x.end > now).sort((a, b) => a.start - b.start)[0] || null };
  },
  finishWeek() { /* every imported day is finished: drop the imported entries, reset the shift and ask for the next week */
    const c = this.cfg(); c.items = (c.items || []).filter(it => ![].concat(it.day == null ? [] : it.day).filter(Boolean).length); c.days = []; c.active = c.items.length > 0; this._dc = null;
    this.state = { shiftStart: 0, tagged: null, done: [] }; this.saveState(); this.draft = null; this._bl = null; this._bk = ''; this.acked = ''; this.autoFor = ''; if (this.open !== 'edit') this.open = 'panel'; persistLocal();
  },
  askHTML() { /* paste box shown while there is no schedule at all */
    const SI = window.ScheduleImporter, cur = SI.normTz(this.cfg().importTz);
    return '<p class="isl-p">' + escAttr(ISLAND_UI.askWeekMsg) + '</p><textarea class="isl-inp" id="isl-paste" placeholder="Paste all your day blocks here" spellcheck="false" aria-label="Pasted schedule"></textarea>' +
      '<select class="isl-inp" id="isl-ptz" style="width:100%" aria-label="Scheduler time zone">' + SI.TZ.map(t => '<option value="' + t.id + '"' + (t.id === cur ? ' selected' : '') + '>' + escAttr(t.short) + '</option>').join('') + '</select>' +
      '<button class="isl-btn pri" data-a="import">Import Schedule</button>';
  },
  /* ---- overtime text + the preview island (a second island beside the main one: upcoming days, edit, delete, paste) ---- */
  otText(ms) { const m = Math.max(0, Math.floor(ms / 60000)); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; },
  wdFmt(ts) { return new Intl.DateTimeFormat('en-US', { timeZone: ISLAND_UI.tz, weekday: 'long' }).format(new Date(ts)); },
  itemOn(it, iso) { return [].concat(it.day == null ? [] : it.day).includes(iso); },
  evStart(day, min) { const base = this.dayOf(day.start); for (let k = 0; k <= 2; k++) { const t = this.todAt(this.addDays(base, k), min); if (t != null && t >= day.start - 60000) return t; } return null; }, /* first moment that clock time comes round inside this shift */
  dayRows(day) { return (this.cfg().items || []).filter(it => this.itemOn(it, day.iso)).map(it => { const t = this.parseTime(it.start); if (!t) return null; const T = ISLAND_UI.types[it.type] || ISLAND_UI.types.other, len = +it.len > 0 ? +it.len : T.len, s = this.evStart(day, t.min); return s == null ? null : { it, len, s, e: s + len * 60000 }; }).filter(Boolean).sort((a, b) => a.s - b.s); },
  togglePV() { this.pv = this.pv ? null : { mode: 'list' }; this._pk = ''; this.renderPV(); },
  renderPV() {
    const el = $('isl-pv'); if (!el) return;
    if (!this.pv) { /* closing: play the exit animation, then hide */
      if (!el.hidden && !el.classList.contains('closing')) { el.classList.add('closing'); clearTimeout(this._pvT); this._pvT = setTimeout(() => { if (!this.pv) { el.hidden = true; el.innerHTML = ''; this._pk = ''; } el.classList.remove('closing'); }, 320); }
      return; }
    if (el.classList.contains('closing')) { clearTimeout(this._pvT); el.classList.remove('closing'); } // reopened mid-animation
    const c = this.cfg(), pv = this.pv, key = [pv.mode, pv.iso, pv.confirm, pv.mode === 'list' ? Math.floor(Date.now() / 60000) : '', (c.days || []).map(d => d.iso + d.start + d.end).join(), (c.items || []).length].join('~');
    if (key !== this._pk || el.hidden) { this._pk = key; el.hidden = false; el.innerHTML = this.pvHTML(Date.now()); }
  },
  pvHTML(now) {
    const pv = this.pv, c = this.cfg(), SI = window.ScheduleImporter, T = ISLAND_UI.types, e = escAttr, sp = x => String(x).replace(/[\u202f\u00a0]/g, ' ');
    const wkd = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long' }), lab = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' });
    if (pv.mode === 'paste') {
      const cur = SI.normTz(c.importTz);
      return '<div class="isl-in"><b>Paste new schedule</b><p class="isl-p" style="font-size:12px">This replaces every day that is loaded now.</p><textarea class="isl-inp" id="pv-paste" placeholder="Paste all your day blocks here" spellcheck="false" aria-label="Pasted schedule"></textarea>' +
        '<select class="isl-inp" id="pv-ptz" style="width:100%" aria-label="Scheduler time zone">' + SI.TZ.map(t => '<option value="' + t.id + '"' + (t.id === cur ? ' selected' : '') + '>' + e(t.short) + '</option>').join('') + '</select>' +
        '<div class="isl-row sp"><button class="isl-btn" data-pv="back">Back</button><button class="isl-btn pri" data-pv="import">Import Schedule</button></div></div>';
    }
    if (pv.mode === 'edit') {
      const d = (c.days || []).find(x => x.iso === pv.iso), dr = pv.draft; if (!d || !dr) { pv.mode = 'list'; return this.pvHTML(now); }
      const opts = cur => Object.keys(T).map(k => '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + T[k].label + '</option>').join('');
      const row = r => '<div class="isl-er" data-iid="' + e(r.iid) + '"><div class="isl-row"><select class="isl-inp" data-pf="type" aria-label="Type">' + opts(r.type) + '</select><input class="isl-inp" data-pf="name" maxlength="40" value="' + e(r.name) + '" placeholder="Name" autocomplete="off"><input class="isl-inp tm" data-pf="start" value="' + e(r.start) + '" autocomplete="off" spellcheck="false" aria-label="Start time"></div>' +
        '<div class="isl-row"><span class="isl-cap2" style="margin:0">Length</span><input class="isl-inp num" type="number" data-pf="len" min="1" max="480" value="' + e(r.len) + '"><span class="isl-cap2" style="margin:0">min</span></div></div>';
      return '<div class="isl-in"><b>Edit \u00b7 ' + e(wkd(d.iso)) + ', ' + e(lab(d.iso)) + '</b><div class="pv-row"><span class="isl-cap2" style="margin:0">Shift</span><input class="isl-inp tm" data-pf="ss" value="' + e(dr.s) + '" autocomplete="off" aria-label="Shift start"><span>\u2013</span><input class="isl-inp tm" data-pf="se" value="' + e(dr.e) + '" autocomplete="off" aria-label="Shift end"></div>' +
        '<div class="isl-list" style="max-height:none;overflow:visible">' + dr.rows.map(row).join('') + '</div><div class="isl-row sp"><button class="isl-btn" data-pv="back">Cancel</button><button class="isl-btn pri" data-pv="save">Save</button></div></div>';
    }
    const days = (c.days || []).filter(d => d.end > now).sort((a, b) => a.start - b.start), st = SI.status(days, now);
    const card = (d, i) => '<div class="pv-day"><div class="pv-h"><b>' + e(wkd(d.iso)) + '<span class="pv-st ' + st[i] + '">' + e(SI.stLabel(st[i])) + '</span></b><span>' + e(lab(d.iso)) + '</span></div><div class="pv-sh"><span>Shift</span><b>' + e(this.phFmt(d.start) + ' \u2013 ' + this.phFmt(d.end)) + '</b></div>' +
      (this.dayRows(d).map(r => '<div class="pv-ev ' + r.it.type + '"><span class="t">' + e(this.phFmt(r.s) + ' \u2013 ' + this.phFmt(r.e)) + '</span><span class="n"><b' + (r.it.note ? ' class="has-note" title="' + e(r.it.note) + '"' : '') + '>' + e(r.it.name) + '</b></span><span class="d">' + e(this.wdFmt(r.s)) + '</span></div>').join('') || '<div class="isl-note" style="margin:0">No specific schedules this day.</div>') +
      '<div class="isl-row"><button class="isl-btn sm" data-pv="edit" data-iso="' + e(d.iso) + '">Edit</button></div></div>';
    const del = pv.confirm ? '<span class="isl-p" style="font-size:12px">Delete all upcoming?</span><button class="isl-btn sm pri" data-pv="delyes">Yes</button><button class="isl-btn sm" data-pv="delno">No</button>' : '<button class="isl-btn sm" data-pv="del">Delete all upcoming</button>';
    return '<div class="isl-in"><div class="isl-row sp"><b>Upcoming schedule</b><button class="isl-btn sm" data-pv="close">Close</button></div>' +
      (days.length ? '<div class="isl-list">' + days.map(card).join('') + '</div>' : '<p class="isl-p">Nothing upcoming.</p>') +
      '<div class="isl-row" style="flex-wrap:wrap"><button class="isl-btn sm pri" data-pv="paste">Paste new</button>' + (days.length ? del : '') + '</div></div>';
  },
  pvAct(a, iso) {
    const pv = this.pv; if (!pv) return; const c = this.cfg(), sp = x => String(x).replace(/[\u202f\u00a0]/g, ' ');
    if (a === 'close') pv.mode = 'close';
    else if (a === 'paste') pv.mode = 'paste'; else if (a === 'back') { pv.mode = 'list'; pv.confirm = false; pv.draft = null; }
    else if (a === 'edit') { const d = (c.days || []).find(x => x.iso === iso); if (!d) return; pv.iso = iso; pv.mode = 'edit'; pv.draft = { s: sp(this.phFmt(d.start)), e: sp(this.phFmt(d.end)), rows: this.dayRows(d).map(r => ({ iid: r.it.iid, type: r.it.type, name: r.it.name, start: sp(this.phFmt(r.s)), len: r.len })) }; }
    else if (a === 'save') { this.pvSave(); return; } else if (a === 'import') { this.pvImport(); return; }
    else if (a === 'del') pv.confirm = true; else if (a === 'delno') pv.confirm = false; else if (a === 'delyes') { this.deleteUpcoming(); return; }
    if (pv.mode === 'close') this.pv = null; this._pk = ''; this.renderPV();
  },
  deleteUpcoming() { /* every day that has not started yet (the one running now stays), from the island AND from the Schedule Import widget so it does not come back */
    const SI = window.ScheduleImporter, c = this.cfg(), now = Date.now(), ds = (c.days || []).filter(d => d.end > now).sort((a, b) => a.start - b.start), st = SI.status(ds, now), gone = ds.filter((d, i) => st[i] === 'upcoming').map(d => d.iso);
    if (this.pv) this.pv.confirm = false; this._pk = ''; if (!gone.length) { showToast('No upcoming days to delete.'); this.renderPV(); return; }
    c.days = c.days.filter(d => !gone.includes(d.iso)); c.items = (c.items || []).filter(it => { const a = [].concat(it.day == null ? [] : it.day).filter(Boolean); return !(a.length && a.every(x => gone.includes(x))); });
    c.active = c.items.length > 0; SI.dropSaved(gone); this._dc = null; this._bl = null; this._bk = ''; persistLocal(); this.evaluate(); showToast(gone.length + (gone.length === 1 ? ' upcoming day deleted.' : ' upcoming days deleted.'));
  },
  pvSave() { /* edits go to the island's schedule (the source). The widget keeps showing what was originally imported */
    const pv = this.pv, el = $('isl-pv'), c = this.cfg(), day = (c.days || []).find(x => x.iso === pv.iso); if (!day) { pv.mode = 'list'; this._pk = ''; this.renderPV(); return; }
    const v = f => { const n = el.querySelector('[data-pf="' + f + '"]'); return n ? n.value : ''; }, ss = this.parseTime(v('ss')), se = this.parseTime(v('se'));
    if (!ss || !se || ss.amb || se.amb) { showToast('Shift times need AM or PM, like 10:00 PM.'); return; }
    const start = this.todAt(day.iso, ss.min), len = ((se.min - ss.min + 1440) % 1440) || 1440, probe = { iso: day.iso, start, end: start + len * 60000 }, out = [], rows = Array.from(el.querySelectorAll('.isl-er'));
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i], g = f => { const n = r.querySelector('[data-pf="' + f + '"]'); return n ? n.value : ''; }, prev = (c.items || []).find(x => x.iid === r.dataset.iid) || {}, t = this.parseTime(g('start'));
      if (!t) { showToast('Row ' + (i + 1) + ': type a start time like 1000p.'); return; }
      let m = t.min; if (t.amb) { const a = this.evStart(probe, t.min), b = this.evStart(probe, (t.min + 720) % 1440); m = b != null && (a == null || b < a) ? (t.min + 720) % 1440 : t.min; } // no AM/PM typed: whichever comes first after the shift starts
      const n = this.normalizeItem({ iid: r.dataset.iid, type: g('type'), name: g('name'), start: this.fmtTime({ min: m, amb: false }), len: g('len'), lead: prev.lead, day: [day.iso], note: prev.note });
      if (n.err) { showToast('Row ' + (i + 1) + ': ' + n.err); return; } out.push(n.item);
    }
    day.start = start; day.end = probe.end; c.items = (c.items || []).filter(it => !this.itemOn(it, day.iso)).concat(out); c.active = c.items.length > 0;
    this._dc = null; this._bl = null; this._bk = ''; persistLocal(); pv.mode = 'list'; pv.draft = null; this._pk = ''; this.evaluate(); showToast('Day updated.');
  },
  pvImport() {
    const SI = window.ScheduleImporter, ta = $('pv-paste'), tz = $('pv-ptz'); if (!SI || !ta) return;
    const blocks = SI.parse(ta.value); if (!blocks.length) { showToast('No schedule found. Paste the full text, starting from the "CCC - ..." line.'); return; }
    const z = tz ? tz.value : SI.DEFAULT_TZ, r = SI.sendToIsland(blocks, z); if (r.allPast) { showToast('Those days have already finished.'); return; }
    SI.syncWidgets(blocks, z); this.pv.mode = 'list'; this._pk = ''; this.evaluate(); showToast('Schedule updated.');
  },
  importPasted() { /* the island's own Import Schedule button */
    const SI = window.ScheduleImporter, ta = $('isl-paste'), tz = $('isl-ptz'); if (!SI || !ta) return;
    const blocks = SI.parse(ta.value); if (!blocks.length) { this.say('No schedule found. Paste the full text, starting from the "CCC - ..." line.'); return; }
    const z = tz ? tz.value : SI.DEFAULT_TZ, r = SI.sendToIsland(blocks, z);
    if (r.allPast) { this.say('Those days have already finished.'); return; }
    SI.syncWidgets(blocks, z); /* the widget shows the same week */
    this.open = 'panel'; this.evaluate();
  },
  clearItems() { const c = this.cfg(); c.items = []; c.days = []; c.active = false; this._bl = null; this._bk = ''; this._dc = null; persistLocal(); this.evaluate(); },
  /* ---- which entries belong to this shift ---- */
  shiftDay() { /* the PH day the shift started on (today before it starts). An entry with a \"day\" only counts on that day */
    const ts = this.loadState().shiftStart || Date.now(), k = Math.floor(ts / 60000); if (this._dc && this._dc.k === k) return this._dc.v;
    const e = this.dayEntry(ts), iso = e ? e.iso : this.dayOf(ts), v = { iso, wk: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][new Date(iso + 'T12:00:00Z').getUTCDay()] }; this._dc = { k, v }; return v;
  },
  dayMatch(it, d) { const a = [].concat(it.day == null ? [] : it.day).filter(Boolean); return !a.length || a.some(x => x === d.iso || x === d.wk); },
  /* first moment the clock time `min` comes round whose break is not already over at `anchor` (a break that is still under way when the shift starts counts; one that already ended is pushed to the next day) */
  nextStart(min, len, anchor) {
    const base = this.dayOf(anchor);
    for (let k = -1; k <= 1; k++) { const t = this.todAt(this.addDays(base, k), min); if (t != null && t + len * 60000 > anchor) return t; }
    return null;
  },

  /* ---- this shift's progress ---- */
  loadState() {
    if (this.state) return this.state;
    let s = null; try { s = JSON.parse(localStorage.getItem('ataraxia_break_state')); } catch (e) {}
    /* old saves were per calendar day and had no shiftStart: there is no way to place them on a shift, so start clean */
    const ok = s && +s.shiftStart > 0, st = ok ? { shiftStart: +s.shiftStart, tagged: s.tagged || null, done: Array.isArray(s.done) ? s.done : [] } : { shiftStart: 0, tagged: null, done: [] };
    /* saved before tag sync existed: no stamp. Date it by the newest thing in it (the tag, else the shift start) so it is never treated as older than everything */
    st.t = +(s && s.t) || (ok ? Math.max(st.shiftStart, (st.tagged && +st.tagged.at) || 0) : 0);
    this.legacy = !!(st.tagged && !(s && +s.t)); /* a tag from before the update, not yet shared */
    this.state = st;
    return this.state;
  },
  saveState(quiet) { /* quiet = housekeeping only: written here, not stamped and not sent to the other devices */
    if (!quiet) { this.state.t = Date.now() + (window.__srvSkew || 0); this.legacy = false; } /* stamped in server time (see brkListen) so a device with a wrong clock can't win or lose sync */
    try { localStorage.setItem('ataraxia_break_state', JSON.stringify(this.state)); } catch (e) {}
    if (!quiet) this.pushState();
  },
  /* alarm bookkeeping: which alarms already rang or were acknowledged. Kept on this device, so a reload never repeats one */
  _seen() { if (!this._sn) { try { this._sn = JSON.parse(localStorage.getItem('ataraxia_alarm_seen') || '{}') || {}; } catch (e) { this._sn = {}; } } return this._sn; },
  alarmMark(k) { const s = this._seen(); s[k] = Date.now(); const ks = Object.keys(s); if (ks.length > 40) ks.sort((a, b) => s[a] - s[b]).slice(0, ks.length - 40).forEach(x => delete s[x]); try { localStorage.setItem('ataraxia_alarm_seen', JSON.stringify(s)); } catch (e) {} },
  ackAlarm() { if (this._alarmKey) this.alarmMark(this._alarmKey); }, /* Got it, or a tap on the pill, while a break is coming up / about to end */
  pushState() { if (window.onBreakState) { try { window.onBreakState(this.state); } catch (e) {} } }, /* sync code: sends this to your other devices as it is */
  applyRemote(r) { /* the newest tag / back / shift start made on another device. Last change wins (t = when it was made) */
    const cur = this.loadState(); if (!r || !(+r.t > (cur.t || 0))) return false;
    const newShift = (+r.shiftStart || 0) !== cur.shiftStart;
    this.state = { shiftStart: +r.shiftStart || 0, tagged: r.tagged || null, done: Array.isArray(r.done) ? r.done : [], t: +r.t };
    this.saveState(true); this.legacy = false; this._bl = null; this._bk = ''; this._dc = null;
    if (newShift) { this.acked = ''; this.autoFor = ''; }
    if (this.open !== 'edit') this.open = '';
    this.evaluate(); return true;
  },
  schedule() { /* this shift's entries as clock times only (works before the shift starts); the end is always start + length */
    const c = this.config || this.cfg(), d = this.shiftDay();
    return (c.items || []).filter(it => this.dayMatch(it, d)).map(it => {
      const t = this.parseTime(it.start); if (!t) return null; const T = ISLAND_UI.types[it.type] || ISLAND_UI.types.other, len = +it.len > 0 ? +it.len : T.len;
      const lead = it.lead != null && it.lead !== '' && +it.lead >= 0 ? Math.min(+it.lead, len - 1) : T.lead;
      return { iid: it.iid, name: it.name, type: it.type, note: it.note || '', s: t.min, amb: t.amb, len, lead, e: (t.min + len) % 1440 };
    }).filter(Boolean);
  },
  breakList() { /* the schedule as real moments, placed relative to Start shift. Empty until the shift has started */
    const t0 = this.loadState().shiftStart; if (!t0) return [];
    const sc = this.schedule(), k = t0 + '|' + JSON.stringify(sc); if (this._bl && this._bl.k === k) return this._bl.v; // evaluate() runs every second: don't redo the time-zone maths each time
    const anchor = Math.floor(t0 / 60000) * 60000;
    const v = sc.map(r => { /* a time typed without AM/PM can be either: take whichever comes round first after Start shift */
      let start = null; (r.amb ? [r.s, (r.s + 720) % 1440] : [r.s]).forEach(m => { const x = this.nextStart(m, r.len, anchor); if (x != null && (start == null || x < start)) start = x; });
      return start == null ? null : { iid: r.iid, key: r.iid, name: r.name, type: r.type, note: r.note, len: r.len, lead: r.lead, id: r.iid + '|' + start, start, end: start + r.len * 60000 };
    }).filter(Boolean);
    this._bl = { k, v }; return v;
  },
  dayEntry(ts) { return (this.cfg().days || []).find(x => ts >= x.start - 6 * 3600000 && ts < x.end) || null; }, /* the imported shift this moment belongs to (started up to 6 h early is fine) */
  shiftEndOf(t0) { const d = this.dayEntry(t0); return d ? d.end : t0 + ISLAND_UI.shiftHours * 3600000; }, /* imported shifts use their real end; hand-typed schedules fall back to shiftHours */
  trackOT(now, st, final) { /* overtime = time past the scheduled end. Kept per day so the Schedule Import widget can list it under that (finished) day */
    const e = st && st.shiftStart ? this.dayEntry(st.shiftStart) : null; if (!e) return; const end = Math.floor(now / 60000) * 60000; if (end <= e.end) return;
    const c = this.cfg(); c.ot = c.ot || {}; const o = c.ot[e.iso]; if (!o || o.end !== end) { c.ot[e.iso] = { start: e.end, end }; if (final) persistLocal(); else persistView(); }
  },
  returnFor(b, at) { /* tagging at `at`: it ends len minutes later; you must be back `lead` minutes before that */
    const end = at + b.len * 60000; return { end, returnBy: end - b.lead * 60000 };
  },
  warnOutside() { /* a break that lands outside the shift window is almost always an AM/PM typo */
    const t0 = this.loadState().shiftStart; if (!t0 || !this.cfg().active) return;
    const out = this.breakList().filter(b => b.start >= this.shiftEndOf(t0)).map(b => b.name);
    if (out.length) this.say(out.join(' & ') + (out.length > 1 ? ' fall' : ' falls') + ' outside your shift (ends ' + this.phFmt(this.shiftEndOf(t0)) + '). Check AM/PM.');
  },

  /* ---- actions ---- */
  tagBreak(b) { const s = this.loadState(), now = Date.now(), rt = this.returnFor(b, now); s.tagged = { id: b.id, iid: b.iid, name: b.name, type: b.type, at: now, end: rt.end, returnBy: rt.returnBy }; if (!s.done.includes(b.id)) s.done.push(b.id); this.saveState(); this.open = ''; this.flash = ''; this.evaluate(); },
  tagNow() { if (this.activeBreak) this.tagBreak(this.activeBreak); },
  takeEarly(id) { const b = this.breakList().find(x => x.id === id); if (!b) return; if (b.start - Date.now() > (+this.cfg().earlyLimit || 0) * 60000) { this.say(ISLAND_UI.tooEarlyMsg); return; } this.tagBreak(b); },
  customTag(name, min) { min = Math.round(+min || 0); if (min < 1) { showToast('Enter how many minutes.'); return; } min = Math.min(min, 480); const s = this.loadState(), now = Date.now(); s.tagged = { custom: true, id: 'custom|' + now, name: name || 'Tag', at: now, end: now + min * 60000, returnBy: now + min * 60000 }; this.saveState(); this.open = ''; this.evaluate(); }, // custom tags never touch the 3 dots
  /* \"I'm back\" (popup button or the check mark): ends the break right away, no questions, never an overbreak */
  back() { this.backNow(); },
  backNow() { const s = this.loadState(); s.tagged = null; this.saveState(); this.open = ''; this.evaluate(); },
  say(t) { this.flash = t; if (this.open !== 'edit') this.open = 'panel'; clearTimeout(this.flashT); this.flashT = setTimeout(() => { this.flash = ''; this.evaluate(); }, ISLAND_UI.flashMs); this.evaluate(); },
  startShift() {
    const s = this.loadState(), now = Date.now();
    /* pressing it again mid-shift must not move the start (that would push every break to tomorrow). Once the 9 hours are up it simply begins the next shift */
    if (s.shiftStart && now < this.shiftEndOf(s.shiftStart)) { this.say('Shift already started. End shift first to start a new one.'); return; }
    if (s.shiftStart) { this.trackOT(now, s, true); persistLocal(); } s.shiftStart = now; s.done = []; if (s.tagged && !s.tagged.custom) s.tagged = null;
    this.saveState(); this.acked = ''; this.autoFor = ''; if (this.cfg().active) { this.open = 'panel'; this.evaluate(); this.warnOutside(); } else this.openEdit();
  },
  endShift() { /* clears the schedule that was typed for this shift. Entries that carry a day belong to a longer schedule (a week, an import) and stay, except dated ones that are now in the past */
    const c = this.cfg(), d = this.shiftDay();
    c.items = (c.items || []).filter(it => { const a = [].concat(it.day == null ? [] : it.day).filter(Boolean); return a.length && !a.every(x => /^\d{4}-/.test(x) && x <= d.iso); });
    const s0 = this.loadState(); if (s0.shiftStart && Date.now() >= this.shiftEndOf(s0.shiftStart)) this.trackOT(Date.now(), s0, true); /* closes the overtime */
    c.days = (c.days || []).filter(x => x.iso > d.iso); this._dc = null; c.active = c.items.length > 0; this._bl = null; this.draft = null; this.state = { shiftStart: 0, tagged: null, done: [] }; this.saveState(); persistLocal(); this.open = ''; this.acked = ''; this.autoFor = ''; this.evaluate();
  },
  /* ---- schedule editor (a list you can add to / remove from) ---- */
  seedRows() { return [['1st break', 'break'], ['Lunch', 'lunch'], ['2nd break', 'break']].map(([name, type]) => ({ iid: this.newId(), name, type, start: '' })); },
  openEdit() { const d = this.shiftDay(), items = (this.cfg().items || []).filter(it => this.dayMatch(it, d)).map(it => Object.assign({}, it)); this.draft = items.length ? items : this.seedRows(); this.open = 'edit'; this._bk = ''; this.evaluate(); },
  readDraft() { /* copy what is typed in the editor back into this.draft (keeps fields the editor does not show: day, note, lead) */
    const prev = {}; (this.draft || []).forEach(x => { prev[x.iid] = x; }); const rows = Array.from(document.querySelectorAll('#isl-body .isl-er')); if (!rows.length) return this.draft || [];
    this.draft = rows.map(r => { const g = f => { const n = r.querySelector('[data-f="' + f + '"]'); return n ? n.value : undefined; }, o = Object.assign({}, prev[r.dataset.iid] || {}, { iid: r.dataset.iid, type: g('type'), name: g('name'), start: g('start') }), ln = g('len'); if (ln !== undefined) o.len = +ln || undefined; return o; });
    return this.draft;
  },
  capText(it) { const T = ISLAND_UI.types[it.type] || ISLAND_UI.types.other, len = +it.len > 0 ? +it.len : T.len, raw = String(it.start || '').trim(), t = this.parseTime(raw);
    if (!raw) return T.label + ' \u00b7 ' + len + ' min'; if (!t) return 'Type a time like 1000';
    return T.label + ' \u00b7 ' + len + ' min \u00b7 ends ' + this.fmtTime({ min: (t.min + len) % 1440, amb: t.amb }); },
  updateCap(row) { if (!row) return; const g = f => { const n = row.querySelector('[data-f="' + f + '"]'); return n ? n.value : undefined; }, cap = row.querySelector('[data-cap]'); if (cap) cap.textContent = this.capText({ type: g('type'), start: g('start'), len: g('len') }); },
  saveSchedule() {
    const rows = this.readDraft(), out = [], d = this.shiftDay();
    for (let i = 0; i < rows.length; i++) { if (!String(rows[i].start || '').trim()) continue; const n = this.normalizeItem(rows[i]); if (n.err) { this.say('Row ' + (i + 1) + ': ' + n.err); return; } out.push(n.item); } // stays in the editor, what you typed is kept
    if (!out.length) { this.say('Add at least one start time'); return; }
    const c = this.cfg(); c.items = out.concat((c.items || []).filter(it => !this.dayMatch(it, d))); c.active = true; this.draft = null; this._bl = null;
    persistLocal(); this.open = 'panel'; this.evaluate(); this.warnOutside();
  },

  /* ---- build the view-model (what the island should show right now) ---- */
  evaluate() {
    if (typeof appData === 'undefined' || !appData) return; // data not loaded yet
    this.sync(); if (!this._fx) { this._fx = 1; try { window.ScheduleImporter.fixDst(); } catch (e) {} } const now = Date.now(); if (this.weekInfo(now).done && !this.loadState().tagged && !this.loadState().shiftStart) this.finishWeek(); // every imported day is over (and the shift is ended, overtime included) -> ask for the next week
    if (!this._looking && !this.cfg().days.length && !(this.cfg().items || []).length && now - (this._lk || 0) > 5000) { /* before asking: does the Schedule Import widget already hold a schedule? */
      this._lk = now; const SI = window.ScheduleImporter, sv = SI && SI.findSaved(); if (sv) { this._looking = true; try { SI.sendToIsland(sv.blocks, sv.tz); } finally { this._looking = false; } return; } }
    const cfg = this.config, st = this.loadState(), U = ISLAND_UI, wk = this.weekInfo(now);
    const sched = this.schedule(), hasSched = !!cfg.active && sched.length > 0, pre = U.preMin * 60000;
    const started = !!st.shiftStart, shiftEnd = started ? this.shiftEndOf(st.shiftStart) : 0, over = started && now >= shiftEnd;
    const list = hasSched ? this.breakList() : [];
    const openB = list.filter(b => !st.done.includes(b.id)).sort((x, y) => x.start - y.start);
    this._sched = hasSched ? sched : []; this._openB = openB; this._shiftEnd = shiftEnd; this._over = over; this._otMs = over ? now - shiftEnd : 0; if (over) this.trackOT(now, st);
    const live = over ? [] : openB.filter(b => b.start < shiftEnd); // only breaks inside the shift can alert
    const mmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return [String(Math.floor(s / 60)), _p2(s % 60)]; };
    const vm = { tone: '', pre: '', a: '', b: '', ap: '', lbl: '', sub: '', chk: false, mode: 'idle', dots: ['wait', 'wait', 'wait'] };
    const dl = list.some(b => b.type !== 'other') ? list.filter(b => b.type !== 'other') : list, slots = dl.slice(0, 3).map(b => b.iid); slots.forEach((_, i) => { vm.dots[i] = st.done.includes(dl[i].id) ? 'done' : 'wait'; }); /* meetings / training never take a dot */ const dot = (iid, v) => { const i = slots.indexOf(iid); if (i > -1) vm.dots[i] = v; }; // the 3 dots follow the first 3 entries; finished ones stay green for the whole shift
    let t = st.tagged; if (t && !t.custom && !list.some(b => b.id === t.id)) { st.tagged = t = null; this.saveState(true); }
    this.activeBreak = null; this.level = ''; this._phase = '';
    if (t) { /* STATE 2 (on break) -> reminder (last 2 / 5 min) -> 4 (overbreak) */
      const E = t.end != null ? t.end : (t.limitAt || t.returnAt || now), RB = t.returnBy != null ? t.returnBy : E; // (older saves only have limitAt/returnAt)
      const dotId = t.iid || String(t.id || '').split('|')[0];
      if (now - E > U.overbreakDropMs) { this.backNow(); return; } // overbreak longer than 5 minutes: the status just goes away
      if (!t.custom && now >= RB && this.autoOn('end')) { showToast('Tagged back in automatically.'); this.backNow(); return; } // automatic: break almost over
      this.currentStatus = 'tagged'; this.currentBreakName = t.name; vm.chk = true; vm.mode = 'break';
      if (now < E) vm.sub = 'Make sure to be back by ' + this.phFmt(RB);
      if (now < RB) { [vm.a, vm.b] = mmss(E - now); vm.lbl = U.onBreakLabel + escAttr(t.name || 'break'); dot(dotId, 'live'); }
      else if (now < E) { /* reminder window: yellow outline + popup with the I'm back button */
        this.level = 'warn'; vm.tone = 'warn'; this._phase = 'remind'; [vm.a, vm.b] = mmss(E - now); vm.lbl = 'Time to return'; dot(dotId, 'live');
        if (this.remindFor !== t.id) { this.remindFor = t.id; this.open = 'remind'; }
      } else { /* the break's own time has run out */
        this.level = 'late'; vm.tone = 'late'; this._phase = 'over'; vm.pre = '-'; [vm.a, vm.b] = mmss(now - E); vm.lbl = U.overLabel; dot(dotId, 'late');
      }
    } else {
      const due = live.filter(b => b.start <= now); let ab = null, state = 'idle';
      if (due.length) { ab = due[due.length - 1]; state = 'due'; } else if (live[0] && live[0].start - now <= pre) { ab = live[0]; state = 'pre'; }
      this.activeBreak = ab; this.currentStatus = ab ? state : 'idle'; this.currentBreakName = ab ? ab.name : null;
      if (ab && state === 'due' && now < ab.end && this.autoOn('start')) { showToast('Tagged ' + ab.name.toLowerCase() + ' automatically.'); this.tagBreak(ab); return; } // automatic: incoming break
      if (ab && state === 'pre') { /* yellow outline + minutes left until the scheduled break/lunch; does NOT expand */
        vm.mode = 'pre'; vm.tone = 'warn'; this.level = 'warn'; [vm.a, vm.b] = mmss(ab.start - now); vm.lbl = _bell + 'Minutes until ' + ab.name.toLowerCase(); dot(ab.iid, 'near');
      } else if (ab) { /* STATE 3: scheduled time reached, not tagged yet. Alert expands and stays until acknowledged / tagged */
        const late = now - ab.start; vm.mode = 'due'; this.level = late >= U.lateAfterMs ? 'late' : 'warn'; vm.tone = this.level; vm.pre = '+'; [vm.a, vm.b] = mmss(late);
        vm.lbl = _bell + ab.name + ' due'; vm.sub = 'If you tag now, return by: ' + this.phFmt(this.returnFor(ab, now).returnBy); dot(ab.iid, this.level === 'late' ? 'late' : 'near'); vm.chk = this.acked === ab.id;
        if (this.acked !== ab.id && this.autoFor !== ab.id) { this.autoFor = ab.id; this.open = 'alert'; }
      } else { /* STATE 1: idle, plain PH clock */
        [vm.a, vm.b, vm.ap] = this.phHM();
        if (over) { vm.mode = 'ot'; vm.pre = '+'; vm.ap = ''; [vm.a, vm.b] = mmss(now - shiftEnd); vm.lbl = U.otMsg; } // past the scheduled end: counter + End shift
        else if (!hasSched) { if (wk.n) { vm.mode = 'off'; vm.lbl = U.noShiftMsg; } else { vm.tone = 'nag'; vm.mode = 'nosched'; vm.lbl = U.noScheduleMsg; } }
        else if (!started) { vm.mode = 'waiting'; vm.lbl = U.notStartedMsg; }  // nothing can be due before Start shift
        else vm.lbl = live[0] ? _bell + 'Next: ' + live[0].name + ' ' + this.phFmt(live[0].start) : U.allDoneMsg;
      }
    }
    if (this.open === 'remind' && !this._phase) this.open = ''; // tagged back (or the break is gone): the popup goes away
    if (this.open === 'alert' && (vm.mode !== 'due' || this.acked === (this.activeBreak && this.activeBreak.id))) this.open = '';
    /* ALARM, once per break: 1 minute before a tagged break ends, or before a scheduled break / lunch starts, unless you have acknowledged it (Got it, or a tap on the pill) */
    let ak = '', am = '', tm = ''; /* tm = what the browser tab says */
    if (t) { const E2 = t.end != null ? t.end : (t.limitAt || t.returnAt || now), R2 = t.returnBy != null ? t.returnBy : E2, nm = t.name || 'Break';
      if (now >= Math.min(R2, E2 - U.alarmMs)) { ak = 'end|' + t.id + '|' + t.at; if (E2 - now <= U.alarmMs && E2 - (+t.at || 0) > U.alarmMs) am = E2 > now ? nm + ' ends in 1 minute' : nm + ' is over'; tm = E2 > now ? 'Break almost over' : 'Break is over'; } }
    else if (this.activeBreak && (this.currentStatus === 'pre' || this.currentStatus === 'due')) { const b2 = this.activeBreak, due2 = this.currentStatus === 'due';
      ak = 'pre|' + b2.id; if (due2 ? this.acked !== b2.id : b2.start - now <= U.alarmMs) am = due2 ? b2.name + ' is due' : b2.name + ' starts in 1 minute'; tm = b2.name + ', tag now'; }
    this._alarmKey = ak;
    const hold = this.holdState(); if (ak && am && !hold && !this._seen()[ak]) { this.alarmMark(ak); AlarmSound.fire(am, tm); showToast(am); }
    if (hold) vm.tone = hold.tone; this._vm = vm; this.render(vm); this.paintChats();
    [['set-early', 'earlyLimit']].forEach(([id, k]) => { const i = $(id); if (i && document.activeElement !== i) i.value = cfg[k]; }); if (this.paintAuto) this.paintAuto();
  },

  /* ---- chat tracker under the pill ---- */
  holdState() { if (!trackOn()) return null; let a = []; try { a = chats.filter(c => c.t0 > 0 && c.hs > 0); } catch (e) {} if (!a.length) return null; const e = Math.max(...a.map(c => Date.now() - c.hs)); return { tone: e >= 270000 ? 'late' : e >= 180000 ? 'warn' : '' }; },
  clk(ms) { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + _p2(m) : _p2(m)) + ':' + _p2(s % 60); },
  paintChats() {
    const box = $('isl-chats'); if (!box) return; const on = trackOn(); $('isl-root').classList.toggle('chats-off', !on); const tb = $('chat-trk'); if (tb) { tb.classList.toggle('on', on); tb.setAttribute('aria-checked', on); } if (!on) { if (box.innerHTML) { box.innerHTML = ''; this._cs = ''; } return; } let all = []; try { all = chats; } catch (e) {}
    const L = all.filter(c => c.t0 > 0), full = all.length >= CHAT_MAX && all.every(c => c.t0 > 0), now = Date.now(), open = L.some(c => c.id === this.sumFor) ? this.sumFor : '';
    const sig = L.map(c => c.id + '|' + chatLabel(c) + '|' + (c.hs ? 1 : 0) + '|' + c.pages.map(p => p.title).join('~')).join('#') + '/' + (full ? 1 : 0) + '/' + open;
    const pb = $('isl-plus'); if (pb) pb.disabled = full; if (sig !== this._cs) { this._cs = sig;
      box.innerHTML = L.map(c => '<div class="ic-row" data-id="' + escAttr(c.id) + '"><button type="button" class="ic-nm" data-c="sum" title="What this customer needs">' + escAttr(chatLabel(c)) + '</button><span class="ic-ht"></span><button type="button" class="ic-hold" data-c="hold"></button><button type="button" class="ic-go" data-c="pad" title="Open scratch pad &amp; documentation" aria-label="Open scratch pad and documentation for ' + escAttr(chatLabel(c)) + '"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>' +
        (open === c.id ? '<div class="ic-sum" data-id="' + escAttr(c.id) + '">' + (c.pages.length ? c.pages.map(p => '<span>' + escAttr(p.title) + '</span>').join('') : '<span>No documentation yet.</span>') + '</div>' : '')).join('');
    }
    box.querySelectorAll('.ic-row').forEach(r => { const c = L.find(x => x.id === r.dataset.id); if (!c) return; const e = now - c.hs, h = r.querySelector('.ic-hold'), s = r.querySelector('.ic-ht'),
      cl = 'ic-hold' + (c.hs ? (e >= 270000 ? ' late' : e >= 180000 ? ' warn' : ' on') : ''), tx = c.hs ? this.clk(e) : 'Hold', ht = this.clk(now - c.t0);
      if (h.className !== cl) h.className = cl; if (h.textContent !== tx) h.textContent = tx; if (s.textContent !== ht) s.textContent = ht; });
  },
  /* ---- paint ---- */
  render(vm) {
    const el = $('island'); if (!el) return; const err = this.err && !this.errSeen, set = (id, v, html) => { const n = $(id); if (html ? n.innerHTML !== v : n.textContent !== v) html ? n.innerHTML = v : n.textContent = v; };
    el.dataset.tone = err ? 'late' : vm.tone; el.dataset.chk = vm.chk && !err ? '1' : ''; el.dataset.ot = vm.mode === 'ot' && !err ? '1' : ''; el.classList.toggle('open', !!this.open);
    set('isl-pre', vm.pre); set('isl-a', vm.a); set('isl-b', vm.b); set('isl-ap', vm.ap);
    el.querySelectorAll('.isl-dots i').forEach((d, i) => { const c = vm.dots[i] || 'wait'; if (d.className !== c) d.className = c; });
    set('isl-lbl', err ? this.err + ' · tap to dismiss' : vm.lbl, true);
    const sub = $('isl-sub'); set('isl-sub', err ? '' : vm.sub); sub.classList.toggle('on', !!vm.sub && !err);
    $('isl-pill').setAttribute('aria-expanded', !!this.open);
    /* the flash message is updated in place (not part of the key below) so showing/hiding it never rebuilds the editor and wipes what you were typing */
    const key = [this.open, this.acked, this.cfg().active, (this.cfg().days || []).length, this.loadState().shiftStart, this._over, this._phase, this._openB.map(b => b.id).join(), this._sched.map(r => r.iid + r.name + r.type + r.s + r.e).join()].join('~');
    if (key !== this._bk) { this._bk = key; $('isl-body').innerHTML = this.bodyHTML(vm); }
    const fl = $('isl-fl'); if (fl) { fl.hidden = !this.flash; if (fl.textContent !== this.flash) fl.textContent = this.flash; }
    const om = $('isl-otm'); if (om && this._over) { const t = this.otText(this._otMs); if (om.textContent !== t) om.textContent = t; } // overtime in the panel counts up in place
    this.renderPV();
  },
  bodyHTML(vm) {
    const fl = '<div class="isl-flash" id="isl-fl" hidden></div>', ab = this.activeBreak;
    if (this.open === 'alert' && ab) return '<div class="isl-in"><b>Scheduled ' + escAttr(ab.name.toLowerCase()) + '</b><p class="isl-p">It\u2019s time. Tag out when you start, or acknowledge to minimize.</p><div class="isl-row">' + (this.acked === ab.id ? '' : '<button class="isl-btn" data-a="ack">Acknowledge</button>') + '<button class="isl-btn pri" data-a="tag">Tagged</button></div></div>';
    if (this.open === 'remind') { const t = this.loadState().tagged; if (t) { const over = this._phase === 'over', nm = escAttr(String(t.name || 'Break')); return '<div class="isl-in"><b>' + (over ? nm + ' is over' : nm + ' ending soon') + '</b><p class="isl-p">' + (over ? 'Your time is up. Tag back as soon as you can.' : 'Make sure to be back by <b>' + this.phFmt(t.returnBy != null ? t.returnBy : t.end) + '</b>.') + '</p><div class="isl-row"><button class="isl-btn" data-a="gotit">Got it</button><button class="isl-btn pri" data-a="backed">I\u2019m back</button></div></div>'; } }
    if (this.open === 'edit') {
      const T = ISLAND_UI.types, opts = cur => Object.keys(T).map(k => '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + T[k].label + '</option>').join('');
      const row = it => '<div class="isl-er" data-iid="' + escAttr(it.iid) + '"><div class="isl-row"><select class="isl-inp" data-f="type" aria-label="Type">' + opts(it.type) + '</select><input class="isl-inp" data-f="name" placeholder="Name" maxlength="40" value="' + escAttr(it.name) + '" autocomplete="off"><input class="isl-inp tm" data-f="start" placeholder="1000" value="' + escAttr(it.start) + '" autocomplete="off" spellcheck="false" aria-label="Start time"></div>' +
        (it.type === 'other' ? '<div class="isl-row"><span class="isl-cap2" style="margin:0">Length</span><input class="isl-inp num" type="number" data-f="len" min="1" max="480" value="' + escAttr(it.len || T.other.len) + '"><span class="isl-cap2" style="margin:0">min</span></div>' : '') + '<div class="isl-cap2" data-cap>' + escAttr(this.capText(it)) + '</div></div>';
      return '<div class="isl-in"><b>Set this shift\u2019s schedule</b><p class="isl-p" style="font-size:12px">Type just the start time, like 1000 (add a or p for AM / PM). The end is filled in for you.</p>' + fl + '<div class="isl-list">' + (this.draft || []).map(row).join('') + '</div><div class="isl-row sp"><button class="isl-btn" data-a="cancel">Cancel</button><button class="isl-btn pri" data-a="save">Save</button></div></div>';
    }
    const st = this.loadState(), rng = r => this.todFmt(r.s, r.amb) + ' \u2013 ' + this.todFmt(r.e, r.amb), note = n => n ? '<div class="isl-note">' + escAttr(n) + '</div>' : ''; let rows = '';
    const wk = this.weekInfo(Date.now()), ask = !this._sched.length && !wk.n, wd = ts => new Intl.DateTimeFormat('en-US', { timeZone: ISLAND_UI.tz, weekday: 'long' }).format(new Date(ts));
    if (ask) rows = this.askHTML();
    else if (!this._sched.length) rows = '<p class="isl-p">' + ISLAND_UI.noShiftMsg + '.' + (wk.next ? ' Next: <b>' + wd(wk.next.start) + '</b>, ' + this.phFmt(wk.next.start) + ' \u2013 ' + this.phFmt(wk.next.end) + '.' : '') + '</p>';
    else if (!st.shiftStart) rows = '<p class="isl-p">Press Start shift when your shift begins. Breaks count from that moment.</p><div class="isl-list">' + this._sched.map(r => '<div class="isl-item"><div><div>' + escAttr(r.name) + '</div><span>' + rng(r) + '</span>' + note(r.note) + '</div></div>').join('') + '</div>';
    else if (this._over) rows = '<p class="isl-p">Overtime: <b id="isl-otm">' + this.otText(this._otMs) + '</b> past your shift end (' + this.phFmt(this._shiftEnd) + '). Press End shift when you are done.</p>';
    else if (!this._openB.length) rows = '<p class="isl-p">' + ISLAND_UI.allDoneMsg + '.</p>';
    else rows = '<div class="isl-list">' + this._openB.map(b => { const out = b.start >= this._shiftEnd; return '<div class="isl-item"><div><div>' + escAttr(b.name) + '</div><span>' + this.phFmt(b.start) + ' \u2013 ' + this.phFmt(b.end) + (out ? ' \u00b7 outside shift' : '') + '</span>' + note(b.note) + '</div>' + (out ? '' : '<button class="isl-btn sm" data-a="early" data-id="' + escAttr(b.id) + '">Take early</button>') + '</div>'; }).join('') + '</div>';
    const tagBox = '<div class="isl-cap">Other Tag</div><div class="isl-row"><input class="isl-inp" id="isl-cn" placeholder="e.g. Bathroom" maxlength="24"><input class="isl-inp num" id="isl-cm" type="number" min="1" max="480" value="' + ISLAND_UI.customDefaultMin + '" aria-label="Minutes"><button class="isl-btn sm" data-a="custom">Go</button></div>';
    const running = st.shiftStart && !this._over;
    return '<div class="isl-in"><div class="isl-row sp"><b>' + (ask ? 'Schedule' : 'This shift') + '</b><div class="isl-row">' + (wk.n ? '<button class="isl-btn sm" data-a="preview" title="Preview the upcoming days">Upcoming</button>' : '') + '<button class="isl-btn sm" data-a="edit" aria-label="Edit schedule" title="Edit schedule"><svg viewBox="0 0 24 24" style="width:14px;height:14px"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg></button></div></div>' + fl + rows + (ask ? '' : tagBox +
      '<div class="isl-row sp"><button class="isl-btn sm" data-a="start">' + (running ? 'Shift started \u00b7 ' + this.phFmt(st.shiftStart) : 'Start shift') + '</button><button class="isl-btn sm" data-a="end">End shift</button></div>') + '</div>';
  }
};
(function () {
  const M = window.SmartScheduleManager, isl = $('island');
  isl.addEventListener('click', e => {
    if (e.target.closest('#isl-end')) { e.stopPropagation(); M.endShift(); return; } // the End shift half of the overtime split
    if (e.target.closest('#isl-chk')) { e.stopPropagation(); if (M.loadState().tagged) M.backNow(); else if (M.activeBreak) M.tagNow(); return; } // check mark = "I tagged back" / tag-out when due
    const b = e.target.closest('[data-a]');
    if (b) { const a = b.dataset.a;
      if (a === 'ack' && M.activeBreak) { M.acked = M.activeBreak.id; M.open = ''; M.evaluate(); }
      else if (a === 'gotit') { M.ackAlarm(); M.open = ''; M.evaluate(); }
      else if (a === 'backed') M.backNow(); else if (a === 'tag') M.tagNow(); else if (a === 'early') M.takeEarly(b.dataset.id);
      else if (a === 'edit') M.openEdit(); else if (a === 'cancel') { M.draft = null; M.open = 'panel'; M.evaluate(); } else if (a === 'save') M.saveSchedule();
      else if (a === 'custom') M.customTag($('isl-cn').value.trim(), $('isl-cm').value);
      else if (a === 'start') M.startShift(); else if (a === 'end') M.endShift(); else if (a === 'import') M.importPasted(); else if (a === 'preview') M.togglePV();
      return; }
    if (e.target.closest('#isl-pill')) { M.ackAlarm(); if (M.err && !M.errSeen) { M.errSeen = true; M.err = ''; } else M.open = M.open ? '' : 'panel'; M.evaluate(); }
  });
  $('isl-pill').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('isl-pill').click(); } });
  $('isl-plus').addEventListener('click', e => { e.stopPropagation(); if (!e.currentTarget.disabled) pillNewChat(e); });
  $('isl-chats').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; e.stopPropagation(); const a = b.dataset.c, r = b.closest('[data-id]'), c = r && chats.find(x => x.id === r.dataset.id);
    if (a === 'new') pillNewChat(e); else if (c && a === 'sum') { M.sumFor = M.sumFor === c.id ? '' : c.id; M.paintChats(); } else if (c && a === 'hold') { c.hs = c.hs ? 0 : Date.now(); chatSave(); M.evaluate(); } else if (c && a === 'pad') openChatDocs(c.id, true); });
  document.addEventListener('click', e => { const path = e.composedPath(); if (M.open === 'panel' && !path.includes(isl) && !path.includes($('isl-pv'))) { M.open = ''; M.evaluate(); } });
  /* editor: type 1000 -> 10:00, live "ends XX:XX" line per row */
  isl.addEventListener('input', e => { const t = e.target, f = t && t.dataset && t.dataset.f; if (!f || M.open !== 'edit') return; if (f === 'start') { const nv = M.autoTime(t.value, e.inputType); if (nv !== t.value) t.value = nv; } M.updateCap(t.closest('.isl-er')); });
  isl.addEventListener('change', e => { const t = e.target, f = t && t.dataset && t.dataset.f; if (!f || M.open !== 'edit') return;
    if (f === 'type') { M.readDraft(); const it = M.draft.find(x => x.iid === t.closest('.isl-er').dataset.iid); if (it && it.type !== 'other') delete it.len; M._bk = ''; M.evaluate(); }
    else if (f === 'start') { const tm = M.parseTime(t.value); if (tm) t.value = M.fmtTime(tm); M.updateCap(t.closest('.isl-er')); } });
  [['set-early', 'earlyLimit', 20]].forEach(([id, k, d]) => { const i = $(id); i.onchange = () => { const v = parseInt(i.value, 10); M.cfg()[k] = isNaN(v) || v < 0 ? d : Math.min(v, 180); persistLocal(); M.evaluate(); }; });
  const pvEl = $('isl-pv'), isT = t => t && t.dataset && (t.dataset.pf === 'start' || t.dataset.pf === 'ss' || t.dataset.pf === 'se');
  pvEl.addEventListener('click', e => { const b = e.target.closest('[data-pv]'); if (b) M.pvAct(b.dataset.pv, b.dataset.iso); });
  pvEl.addEventListener('input', e => { const t = e.target; if (isT(t)) { const nv = M.autoTime(t.value, e.inputType); if (nv !== t.value) t.value = nv; } });
  pvEl.addEventListener('change', e => { const t = e.target; if (isT(t)) { const tm = M.parseTime(t.value); if (tm) t.value = M.fmtTime(tm); } });
  let _hv = 0; setInterval(() => { if (document.hidden && (++_hv % 3)) return; M.evaluate(); }, 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden) M.evaluate(); });
})();
/* ---- island: drag to move. It hangs from the screen edges it is nearest to, so it always grows toward the middle of the screen ---- */
(function () {
  const root = $('isl-root'), isl = $('island'), KEY = 'ataraxia_island_pos2', OLD = 'ataraxia_island_pos';
  let st = null, drag = null, moved = false; // st = { h:'left'|'right', v:'top'|'bottom', dx, dy } (distance to those edges); null = default bottom-right
  const anchorFor = r => ({ h: (r.left + r.right) / 2 > innerWidth / 2 ? 'right' : 'left', v: (r.top + r.bottom) / 2 > innerHeight / 2 ? 'bottom' : 'top' });
  const fromRect = (r, a) => ({ h: a.h, v: a.v, dx: a.h === 'left' ? r.left : innerWidth - r.right, dy: a.v === 'top' ? r.top : innerHeight - r.bottom });
  const apply = () => {
    const s = root.style;
    if (!st) { s.left = s.right = s.top = s.bottom = ''; root.dataset.h = 'right'; root.dataset.v = 'bottom'; return; }
    s.left = st.h === 'left' ? st.dx + 'px' : 'auto'; s.right = st.h === 'right' ? st.dx + 'px' : 'auto';
    s.top = st.v === 'top' ? st.dy + 'px' : 'auto'; s.bottom = st.v === 'bottom' ? st.dy + 'px' : 'auto';
    root.dataset.h = st.h; root.dataset.v = st.v;
  };
  const save = () => { try { if (st) localStorage.setItem(KEY, JSON.stringify(st)); else localStorage.removeItem(KEY); } catch (e) {} };
  // re-pick the anchor edges from where the island sits now (same spot on screen, only the growth direction changes)
  const settle = () => { if (root.classList.contains('srch')) return; const r = root.getBoundingClientRect(); st = fromRect(r, anchorFor(r)); apply(); save(); };
  const clamp = () => {
    if (root.classList.contains('srch')) return;
    const r = root.getBoundingClientRect(), m = 8; let dx = 0, dy = 0;
    if (r.left < m) dx = m - r.left; else if (r.right > innerWidth - m) dx = innerWidth - m - r.right;
    if (r.top < m) dy = m - r.top; else if (r.bottom > innerHeight - m) dy = innerHeight - m - r.bottom;
    if (!dx && !dy) return;
    if (!st) st = fromRect(r, { h: 'right', v: 'bottom' });
    st.dx += st.h === 'left' ? dx : -dx; st.dy += st.v === 'top' ? dy : -dy; apply();
  };
  try { const p = JSON.parse(localStorage.getItem(KEY)); if (p && isFinite(p.dx) && isFinite(p.dy) && (p.h === 'left' || p.h === 'right') && (p.v === 'top' || p.v === 'bottom')) st = p; } catch (e) {}
  if (!st) { // older builds saved an offset from the old default bottom-left spot: convert it once
    try { const o = JSON.parse(localStorage.getItem(OLD)); if (o && isFinite(o.x) && isFinite(o.y) && (o.x || o.y)) { const cs = getComputedStyle(root); st = { h: 'left', v: 'bottom', dx: 20 + o.x, dy: (parseFloat(cs.bottom) || 18) - o.y }; apply(); settle(); } } catch (e) {}
  }
  apply(); clamp();
  new ResizeObserver(() => { if (!drag) clamp(); }).observe(isl);
  addEventListener('resize', () => { clamp(); if (st) save(); });

  isl.addEventListener('pointerdown', e => { if (e.button || root.classList.contains('srch') || e.target.closest('button,input,select,a')) return; e.preventDefault();drag = { sx: e.clientX, sy: e.clientY, pid:e.pointerId, on: false }; /* capture starts only once a real drag begins, so a plain tap still reaches the pill */ });
  document.addEventListener('pointermove', e => {
    if (!drag||e.pointerId!==drag.pid) return; const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.on && Math.hypot(dx, dy) > 5) {
      drag.on = true;
      if(root.classList.contains('wb-docked')){
        const r=root.getBoundingClientRect();appData.settings.islandDock=false;
        window.WorkbookFeatureRefresh?.();st=fromRect(r,{h:'left',v:'top'});apply();persistLocal();
      }
      if (!st) st = fromRect(root.getBoundingClientRect(), { h: 'right', v: 'bottom' });
      drag.x0 = st.dx; drag.y0 = st.dy; isl.setPointerCapture(e.pointerId); root.classList.add('dragging');
    }
    if (drag.on) { st.dx = drag.x0 + (st.h === 'left' ? dx : -dx); st.dy = drag.y0 + (st.v === 'top' ? dy : -dy); apply(); clamp(); }
  });
  const end = () => { if (drag && drag.on) { moved = true; setTimeout(() => { moved = false; }, 80); root.classList.remove('dragging'); settle(); } drag = null; };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  isl.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true); // a drag must not count as a tap
  const rs = $('isl-reset'); if (rs) rs.onclick = () => { st = null; apply(); save(); try { localStorage.removeItem(OLD); } catch (e) {} };
  // after it closes again, re-pick the anchor edges from where it ended up
  let wasOpen = isl.classList.contains('open');
  new MutationObserver(() => { const o = isl.classList.contains('open'); if (wasOpen && !o && st) setTimeout(() => { if (!isl.classList.contains('open') && !drag) settle(); }, 750); wasOpen = o; }).observe(isl, { attributes: true, attributeFilter: ['class'] });
})();

/* ---- number steppers: swap the native spin arrows for themed up/down chevrons (also covers inputs the app re-renders later) ---- */
(function () {
  const ico = d => '<svg viewBox="0 0 12 12"><path d="' + d + '"/></svg>';
  function enhance(i) {
    if (i.dataset.nstep) return; i.dataset.nstep = '1';
    const w = document.createElement('span'); w.className = 'nstep' + (i.classList.contains('num') ? ' num' : '');
    i.parentNode.insertBefore(w, i); w.appendChild(i);
    const col = document.createElement('span'); col.className = 'nstep-b';
    [['up', 'M2.5 7.5L6 4l3.5 3.5'], ['dn', 'M2.5 4.5L6 8l3.5-3.5']].forEach(([k, d]) => {
      const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-label', k === 'up' ? 'Increase' : 'Decrease'); b.innerHTML = ico(d);
      const step = () => { try { k === 'up' ? i.stepUp() : i.stepDown(); } catch (e) {} i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); };
      let t1 = 0, t2 = 0; const stop = () => { clearTimeout(t1); clearInterval(t2); };
      b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); step(); t1 = setTimeout(() => { t2 = setInterval(step, 70); }, 380); }); // hold to repeat
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop));
      b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); });
      col.appendChild(b);
    });
    w.appendChild(col);
  }
  document.addEventListener('wheel', e => { const t = e.target; if (t && t.type === 'number' && document.activeElement === t) t.blur(); }, { passive: true }); // scrolling over a focused number field would silently change it
  let q = 0; const scan = () => { q = 0; document.querySelectorAll('input[type=number]:not([data-nstep])').forEach(enhance); };
  const mo = new MutationObserver(ms => { if (!q && ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1))) q = requestAnimationFrame(scan); });
  ['wsc', 'isl-root'].forEach(id => { const n = document.getElementById(id); if (n) mo.observe(n, { childList: true, subtree: true }); });
  scan();
})();

function openAddHubModal() {
  if(appData.activeChapterId===DOC_CHATS_ID){addChat();return}
  if(!appData.activeChapterId) { showToast('Select a chapter first.'); return; }
  const t=appData.activeChapterId===TOOLS_ID;/* Tools only takes widgets */
  $('hub-tabs').style.display=t?'none':'';$('add-hub-title').textContent=t?'Add Widget to Tools':(isDoc(appData.activeChapterId)?'Add to Documentation':'Add to Workspace');
  switchHubTab(t?'widget':'page'); openModal('add-hub-modal');
}

function addWidget(type) {
  if(type==='image'){closeModal('add-hub-modal');openImageWidgetModal();return}
  const wp = newWidgetPage(type, appData.activeChapterId), nid = wp.id;/* sizes live in WIDGET_DEFS; the ones without a height fit their own content */
  appData.pages.push(wp);
  if(type==='schedule'&&window.SmartScheduleManager)SmartScheduleManager.prompted=true;/* they just added it, no need to ask */
  persistLocal(); closeModal('add-hub-modal'); renderPages(); revealNode(nid);
}

/* ---------- image widget: a borderless picture. Asked for through a paste / drag / select pop-up, no title, keeps its shape when resized ---------- */
let imgwTarget=null,imgwBusy=false;
function imgSize(A,w0){let w=Math.max(MIN_PW,w0||40),h=Math.round(w*A);
 if(h>110){h=110;w=Math.max(MIN_PW,Math.round(h/A));h=Math.round(w*A)}
 if(h<MIN_PH){h=MIN_PH;w=Math.round(h/A)}
 return [clamp(w,MIN_PW,MAX_U),clamp(h,MIN_PH,MAX_U)]}
function openImageWidgetModal(id){imgwTarget=typeof id==='string'?id:null;
 $('imgw-title').textContent=imgwTarget?'Replace image':'Add image';$('imgw-status').textContent='';
 $('imgw-drop').classList.remove('over','busy');$('imgw-file').value='';openModal('imgw-modal');setTimeout(()=>$('imgw-drop').focus(),30)}
async function imgwTake(file){
 if(!file||imgwBusy)return;
 if(file.type&&!file.type.startsWith('image/')){$('imgw-status').textContent='That is not an image.';return}
 imgwBusy=true;$('imgw-drop').classList.add('busy');$('imgw-status').textContent='Compressing and uploading…';
 try{
  if(!window.PageImages)throw new Error('Image uploads are not ready yet.');
  const r=await window.PageImages.upload(file);
  const dim=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res([i.naturalWidth,i.naturalHeight]);i.onerror=()=>rej(new Error('Could not read this image.'));i.src=r.thumb});
  URL.revokeObjectURL(r.thumb);
  if(!$('imgw-modal').classList.contains('open'))return;/* cancelled while uploading */
  const A=dim[1]/dim[0],p=imgwTarget&&appData.pages.find(x=>x.id===imgwTarget&&x.isWidget&&x.widgetType==='image');
  if(p){const [w,h]=imgSize(A,p.w);Object.assign(p,{image:{key:r.key,position:'below',alt:(p.image&&p.image.alt)||''},aspect:A,w,h});
   persistLocal();closeModal('imgw-modal');renderHero();renderPages()}
  else{const wp=newWidgetPage('image',appData.activeChapterId),[w,h]=imgSize(A,40);
   Object.assign(wp,{image:{key:r.key,position:'below',alt:''},aspect:A,w,h});appData.pages.push(wp);
   persistLocal();closeModal('imgw-modal');renderHero();renderPages();revealNode(wp.id)}
 }catch(e){$('imgw-status').textContent=String(e.message||e)}
 finally{imgwBusy=false;$('imgw-drop').classList.remove('busy');$('imgw-file').value=''}}
$('imgw-file').onchange=()=>imgwTake($('imgw-file').files[0]);
$('imgw-drop').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('imgw-file').click()}});
['dragenter','dragover'].forEach(t=>$('imgw-modal').addEventListener(t,e=>{e.preventDefault();if(e.target.closest('#imgw-drop'))$('imgw-drop').classList.add('over')}));
$('imgw-modal').addEventListener('dragleave',e=>{if(!e.relatedTarget||!$('imgw-drop').contains(e.relatedTarget))$('imgw-drop').classList.remove('over')});
$('imgw-modal').addEventListener('drop',e=>{e.preventDefault();$('imgw-drop').classList.remove('over');imgwTake([...(e.dataTransfer?.files||[])].find(f=>!f.type||f.type.startsWith('image/'))||e.dataTransfer?.files?.[0])});
document.addEventListener('paste',e=>{if(!$('imgw-modal').classList.contains('open'))return;
 const f=[...(e.clipboardData?.files||[])].find(x=>x.type.startsWith('image/'));
 e.preventDefault();e.stopPropagation();if(f)imgwTake(f);else $('imgw-status').textContent='No image on the clipboard. Press Win + Shift + S, select an area, then paste.'},true);
function openImageDescModal(id){const p=appData.pages.find(x=>x.id===id);if(!p)return;
 if(!(p.image&&p.image.key)){showToast('Add an image first.');return}
 $('imgd-id').value=id;$('imgd-input').value=p.image.alt||'';openModal('imgd-modal');setTimeout(()=>{const f=$('imgd-input');f.focus();f.select()},40)}
function saveImageDesc(){const id=$('imgd-id').value,p=appData.pages.find(x=>x.id===id);
 if(p&&p.image){p.image=Object.assign({},p.image,{alt:$('imgd-input').value.trim().slice(0,200)});persistLocal();refreshCard(id)}closeModal('imgd-modal')}
$('imgd-input').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();saveImageDesc()}});
function buildImageCard(p){
 const card=el('div','card fi imgw');card.dataset.pid=p.id;card.tabIndex=0;card.setAttribute('aria-label',(p.image&&p.image.alt)||'Image');
 card.addEventListener('keydown',e=>{if(e.target===card)gripKey(e,p.id)});
 if(pageImageProps(p).image)window.PageImages?.mount(card,p);
 else{const em=el('div','imgw-empty'),b=el('button','btn out sm');b.type='button';b.textContent='Add image';b.onclick=()=>openImageWidgetModal(p.id);em.append(b);card.append(em)}
 const dd=el('div','dd imgw-dd'),db=el('button','ib',ic('dots')),m=el('div','menu');m.id='menu-'+p.id;db.title='More';db.setAttribute('aria-label','Image options');db.onclick=e=>{e.stopPropagation();toggleDropdown(p.id,db)};
 const rp=el('button','mi',ic('pen')+'Replace image');rp.onclick=()=>openImageWidgetModal(p.id);
 const ds=el('button','mi',ic('pen')+'Description');ds.onclick=()=>openImageDescModal(p.id);
 const du=el('button','mi',ic('dup')+'Duplicate');du.onclick=()=>duplicatePage(p.id);
 const de=el('button','mi del',ic('trash')+'Delete');de.onclick=()=>deletePage(p.id);
 m.append(rp,ds,du,de);dd.append(db,m);card.append(dd);addHandles(card);return card}

/* ---------- widgets: calculator, smart schedule, quote formatter ---------- */
const escAttr = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const WIDGET_KEYS = ['isWidget', 'widgetType', 'calcMode', 'scheduleSettings', 'importData', 'aspect', 'csat', 'scratch', 'calcHist', 'qfHist', 'ahtGoal', 'checklist'];
function applyVariantImage(p,vi){/* a page's own image field always mirrors the variant on show */
 const im=p.variants&&p.variants[vi]?pageImageProps(p.variants[vi]).image:null;if(im)p.image=im;else delete p.image}
function syncVariantImage(p){/* older pages kept one image for the whole page: hand it to every variant once, then follow the active variant */
 if(!p.variants||!p.variants.length)return;const base=pageImageProps(p).image||null;
 p.variants.forEach(v=>{if(v&&!('image' in v))v.image=base?{...base}:null});
 const av=Number.isInteger(p.activeVariant)&&p.activeVariant>=0&&p.activeVariant<p.variants.length?p.activeVariant:0;applyVariantImage(p,av)}
/* ---------- Documentation checklist data. A page with one variant keeps its list in page.checks, a page with several keeps one in each variant's checks. Items are {id,t,d} ---------- */
function ckHolder(p){return p&&p.variants&&p.variants.length?(p.variants[Number.isInteger(p.activeVariant)&&p.variants[p.activeVariant]?p.activeVariant:0]||null):p}
function pageChecks(p){if(!p||p.isWidget)return null;const h=ckHolder(p);return h&&Array.isArray(h.checks)&&h.checks.length?h.checks:null}
function cleanChecks(a,reset){return Array.isArray(a)?a.filter(x=>x&&typeof x.t==='string'&&x.t.trim()).slice(0,100).map(x=>({id:typeof x.id==='string'&&x.id?x.id.slice(0,40):'k'+rid(),t:x.t.trim().slice(0,300),d:reset?false:!!x.d})):[]}
function ckProps(p){const L=cleanChecks(p&&p.checks,true);return L.length?{checks:L}:{}}/* for copies: same items, all unticked */
function ckLocked(p){if(!(appData.settings&&appData.settings.ckLock))return false;const L=pageChecks(p);return !!L&&!L.every(x=>x.d)}
function pageImageProps(src){const i=src&&src.image;return i&&/^[a-f0-9]{64}\/[a-f0-9]{48}$/.test(i.key)?{image:{key:i.key,position:i.position==='above'?'above':'below',alt:String(i.alt||'').slice(0,200)}}:{}}
/* copies the widget fields of a page so duplicated / copied / pasted widgets stay widgets */
function widgetProps(src) {
  const o = {};
  if (src && src.isWidget) WIDGET_KEYS.forEach(k => { if (src[k] !== undefined) o[k] = JSON.parse(JSON.stringify(src[k])); });
  return o;
}

/* Quote Formatter: rebuilds amounts that were pasted as "$ / 4,242 / .25", keeps related lines together */
function cleanQuote(raw) {
  let t = String(raw || '').replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ');
  t = t.replace(/\$\s*(-|\u2212)?\s*(?=[\d.])/g, (m, neg) => (neg ? '-$' : '$')); // "$" then the number on the next line; "$ / -1" becomes "-$1"
  t = t.replace(/(-?\$[\d,]+)\s*\n\s*\.\s*(\d{2})(?!\d)/g, '$1.$2');          // ".25" cents on the next line
  t = t.replace(/(-?\$[\d,]+\.\d{2})[ \t]*\n+[ \t]*(for\s[^\n$]+)/gi, '$1 $2'); // "for 6-month policy"
  t = t.replace(/(-?\$[\d,]+\.\d{2})[ \t]*\n+[ \t]*\/\s*([a-z]+)/gi, '$1 / $2'); // "/ month"
  const lines = t.split('\n').map(l => l.replace(/[ \t]+/g, ' ').trim());
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i] !== '') { out.push(lines[i]); continue; }
    if (!out.length || out[out.length - 1] === '') continue;               // leading and repeated blank lines
    let j = i + 1; while (j < lines.length && lines[j] === '') j++;
    if (j >= lines.length) continue;                                       // trailing blank lines
    if (/^-?\$/.test(out[out.length - 1]) && /^-?\$/.test(lines[j])) continue; // amounts stay on consecutive lines
    out.push('');                                                          // one blank line between sections
  }
  return out.join('\n');
}

/* the new premium of the current term: the amount under "New Premium (after change)" ("... for 6-month policy"); not the renewal one */
function quotePremium(text) { const m = /New\s+Premium[^\n]*\n\s*(\$[\d,]+\.\d{2})\s+for\s+\d+[- ]month/i.exec(text || ''); return m ? m[1] : ''; }

/* ---------- Quote Formatter: download as a stand-alone .html (right-click the widget) ---------- */
function isQuoteCard(n){const c=n&&n.closest&&n.closest('.card[data-pid]'),p=c&&appData.pages.find(x=>x.id===c.dataset.pid);return !!(p&&p.isWidget&&(p.widgetType==='formatter'||p.widgetType==='csat'))}
const QF_CSS=String.raw`:root{--bg:#fff;--surf:#f4f4f5;--card:#fff;--line:#ddd;--txt:#111;--mut:#555;--p:#4f46e5;--on-p:#fff;--pc:#e8e6fb;--on-pc:#111;color-scheme:light}
*{box-sizing:border-box;margin:0;padding:0}
html{height:100%}
body{min-height:100%;display:flex;align-items:center;justify-content:center;padding:28px 16px;font-family:"Segoe UI",system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif;font-size:14px;line-height:1.4;background:var(--bg);color:var(--txt);transition:background .25s,color .25s}
button,input,textarea{font:inherit;color:inherit}
button{cursor:pointer;border:0;background:none}
:focus-visible{outline:2px solid var(--p);outline-offset:2px}
.qf{width:100%;max-width:620px;display:flex;flex-direction:column;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:24px;padding:20px 22px 14px;transition:background .25s,border-color .25s}
.qf h1{font-size:17px;font-weight:600}
.in{display:block;width:100%;min-height:140px;resize:vertical;background:var(--surf);color:var(--txt);border:1px solid var(--line);border-radius:10px;padding:9px 12px;font:13px/1.45 ui-monospace,Menlo,Consolas,monospace;outline:none;transition:background .25s,border-color .15s}
.in:focus{border-color:var(--p);box-shadow:0 0 0 1px var(--p)}
.in::placeholder{color:var(--mut)}
.go{height:36px;width:100%;border-radius:999px;background:var(--p);color:var(--on-p);font-weight:500;transition:filter .15s,transform .1s}
.go:hover{filter:brightness(.93)}
.go:active{transform:scale(.98)}
.tools{display:flex;flex-wrap:wrap;align-items:center;gap:10px 20px;padding-top:12px;border-top:1px solid var(--line)}
.grp{display:flex;align-items:center;gap:10px}
.tools label{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.shade{-webkit-appearance:none;appearance:none;width:150px;height:12px;border-radius:999px;border:1px solid var(--line);background:linear-gradient(90deg,#000,#fff);outline:none;cursor:pointer}
.shade::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:var(--p);border:3px solid var(--card);box-shadow:0 0 0 1px var(--mut)}
.shade::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:var(--p);border:3px solid var(--card);box-shadow:0 0 0 1px var(--mut)}
.shade:focus-visible{outline:2px solid var(--p);outline-offset:3px}
.sw{display:flex;flex-wrap:wrap;gap:7px;align-items:center}
.sw button,.sw .cu{position:relative;display:block;width:20px;height:20px;padding:0;border-radius:50%;border:2px solid var(--card);box-shadow:0 0 0 1px var(--line);overflow:hidden}
.sw button.on,.sw .cu.on{box-shadow:0 0 0 2px var(--p)}
.sw .cu{background:conic-gradient(red,yellow,lime,aqua,blue,magenta,red)}
.sw .cu input{position:absolute;inset:-8px;width:calc(100% + 16px);height:calc(100% + 16px);opacity:0;cursor:pointer;border:0;padding:0}
.brand{text-align:center;font-size:10.5px;letter-spacing:.22em;color:var(--mut);opacity:.75;padding-top:2px}
#toast{position:fixed;left:50%;bottom:26px;transform:translate(-50%,16px);background:var(--txt);color:var(--bg);padding:10px 20px;border-radius:999px;font-size:13.5px;opacity:0;pointer-events:none;transition:.2s;max-width:calc(100% - 32px);text-align:center}
#toast.show{opacity:1;transform:translate(-50%,0)}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
.qh{display:flex;align-items:center;gap:4px}
.qh h1{flex:1}
.ibq{width:32px;height:32px;display:grid;place-items:center;border-radius:50%;color:var(--mut);transition:background .15s,color .15s}
.ibq:hover,.ibq[aria-expanded=true]{background:var(--pc);color:var(--p)}
.hist{border:1px solid var(--line);background:var(--surf);border-radius:12px;padding:6px;display:flex;flex-direction:column;gap:4px}
.hist[hidden]{display:none}
.hl{max-height:210px;overflow:auto;display:flex;flex-direction:column;gap:2px}
.hr{display:flex;align-items:stretch;gap:2px}
.hi{flex:1;min-width:0;text-align:left;padding:6px 8px;border-radius:8px}
.hi:hover{background:var(--pc);color:var(--on-pc)}
.hi span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-wrap;word-break:break-word;font:12px/1.4 ui-monospace,Menlo,Consolas,monospace}
.hi small{display:block;margin-top:2px;font-size:10.5px;color:var(--mut)}
.hi:hover small{color:inherit;opacity:.8}
.hx{width:28px;border-radius:8px;color:var(--mut);font-size:17px;line-height:1}
.hx:hover{background:var(--pc);color:var(--p)}
.hf{display:flex;justify-content:space-between;align-items:center;padding:2px 6px;font-size:11.5px;color:var(--mut)}
.hf button{color:var(--p);font-size:12px}
.hn{text-align:center;color:var(--mut);padding:10px;font-size:12.5px}`;
const QF_BODY=String.raw`<main class="qf">
<div class="qh"><h1>Quote Formatter</h1><button type="button" class="ibq" id="qf-hbtn" title="History" aria-label="History" aria-expanded="false" aria-controls="qf-hist"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></button><button type="button" class="ibq" id="qf-trash" title="Clear" aria-label="Clear quote formatter"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></svg></button></div>
<div class="hist" id="qf-hist" hidden><div class="hl" id="qf-hl"></div><div class="hf"><span id="qf-hn"></span><button type="button" id="qf-hclr">Clear history</button></div></div>
<textarea class="in" id="qf-in" placeholder="Paste raw messy quote here..." spellcheck="false" aria-label="Raw quote"></textarea>
<textarea class="in" id="qf-out" placeholder="Cleaned output..." readonly aria-label="Cleaned quote"></textarea>
<button type="button" class="go" id="qf-go">Clean &amp; copy</button>
<div class="tools">
<div class="grp"><label for="qf-shade">Shade</label><input type="range" class="shade" id="qf-shade" min="0" max="100" step="1" value="98" aria-label="Shade from black to white"></div>
<div class="grp"><label>Color</label><div class="sw" id="qf-sw"></div></div>
</div>
<div class="brand">ataraxia</div>
</main>
<div id="toast" role="status"></div>`;
const QF_JS=String.raw`(function(){
var DEF={shade:__SHADE__,hue:__HUE__},KEY='ataraxia_quote_formatter_theme',HUES=[4,24,45,140,172,205,232,262,300,335];
var $=function(i){return document.getElementById(i)};
/*__CLEAN__*/
function hsl2rgb(h,s,l){s/=100;l/=100;var k=function(n){return (n+h/30)%12},a=s*Math.min(l,1-l),f=function(n){return l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)))};return [f(0),f(8),f(4)].map(function(v){return Math.round(v*255)})}
function hex(a){return '#'+a.map(function(v){v=Math.max(0,Math.min(255,Math.round(v)));return (v<16?'0':'')+v.toString(16)}).join('')}
function lum(a){var c=a.map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function cr(a,b){var x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function mixc(a,b,t){return a.map(function(v,i){return v+(b[i]-v)*t})}
function ink(bg){var w=[244,241,247],k=[22,20,26];return cr(w,bg)>=cr(k,bg)?w:k}
function clamp(v){return Math.max(0,Math.min(100,v))}
var st={shade:DEF.shade,hue:DEF.hue};
try{var sv=JSON.parse(localStorage.getItem(KEY)||'null');if(sv&&isFinite(sv.shade)&&isFinite(sv.hue)){st.shade=clamp(+sv.shade);st.hue=((+sv.hue%360)+360)%360}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
var sw=$('qf-sw'),cust=null,custIn=null;
function build(){HUES.forEach(function(h){var b=document.createElement('button');b.type='button';b.dataset.h=h;b.style.background='hsl('+h+',60%,50%)';b.title='Color';b.setAttribute('aria-label','Accent color');b.onclick=function(){st.hue=h;apply();save()};sw.appendChild(b)});
 cust=document.createElement('span');cust.className='cu';cust.title='Custom color';custIn=document.createElement('input');custIn.type='color';custIn.setAttribute('aria-label','Custom color');
 custIn.oninput=function(){var h=hexHue(custIn.value);if(h!=null){st.hue=h;apply();save()}};cust.appendChild(custIn);sw.appendChild(cust)}
function hexHue(x){var m=/^#([0-9a-f]{6})$/i.exec(x);if(!m)return null;var n=parseInt(m[1],16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(!d)return st.hue;var h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?(b-r)/d+2:(r-g)/d+4;return Math.round(h*60)%360}
function apply(){
 var L=st.shade,h=st.hue,dk=L<52,rs=document.documentElement.style,set=function(k,v){rs.setProperty(k,hex(v))};
 var bg=hsl2rgb(h,14,L),card=hsl2rgb(h,14,clamp(dk?L+6:L+4)),surf=hsl2rgb(h,14,clamp(dk?L+11:L-4)),line=hsl2rgb(h,14,clamp(dk?L+22:L-15));
 var txt=ink(bg),mut=mixc(txt,card,.38),pl=dk?74:40,p=hsl2rgb(h,62,pl),n=0;
 while(cr(p,card)<3&&n++<40){pl=clamp(pl+(dk?3:-3));p=hsl2rgb(h,62,pl)}
 var pc=mixc(p,card,.84);
 set('--bg',bg);set('--card',card);set('--surf',surf);set('--line',line);set('--txt',txt);set('--mut',mut);set('--p',p);set('--on-p',ink(p));set('--pc',pc);set('--on-pc',ink(pc));
 rs.setProperty('color-scheme',dk?'dark':'light');
 $('qf-shade').value=L;
 var on=false;Array.prototype.forEach.call(sw.querySelectorAll('button'),function(b){var s=Math.round(h)===+b.dataset.h;if(s)on=true;b.classList.toggle('on',s)});
 if(cust){cust.classList.toggle('on',!on);if(!on){cust.style.background='hsl('+h+',60%,50%)'}else{cust.style.background=''}}}
$('qf-shade').oninput=function(){st.shade=+this.value;apply();save()};
var tt=0;function toast(m){var t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('show')},2200)}
function fb(t){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;left:-9999px;top:0';document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok}
function copy(t){if(navigator.clipboard&&window.isSecureContext){return navigator.clipboard.writeText(t).then(function(){return true},function(){return fb(t)})}return Promise.resolve(fb(t))}
$('qf-in').addEventListener('input',function(){$('qf-out').value=cleanQuote(this.value)});
$('qf-go').onclick=function(){var v=cleanQuote($('qf-in').value);$('qf-out').value=v;if(!v){toast('Paste a quote first.');return}addHist(v);copy(v).then(function(ok){toast(ok?'Cleaned & copied to clipboard!':'Copy failed. Select the text and press Ctrl+C.')})};
var HK='ataraxia_quote_formatter_history',H=[],hct=0;
try{var hv=JSON.parse(localStorage.getItem(HK)||'[]');if(Array.isArray(hv))H=hv.filter(function(x){return x&&typeof x.t==='string'&&x.t}).slice(0,50)}catch(e){}
function hsave(){try{localStorage.setItem(HK,JSON.stringify(H))}catch(e){}}
function addHist(t){if(!t)return;H=H.filter(function(x){return x.t!==t});H.unshift({t:t,at:Date.now()});if(H.length>50)H.length=50;hsave();hdraw()}
function hwhen(ts){try{return new Date(ts).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}catch(e){return ''}}
function hdraw(){var box=$('qf-hl'),n=$('qf-hn'),cb=$('qf-hclr');box.textContent='';
 if(!H.length){var e=document.createElement('div');e.className='hn';e.textContent='No history yet. Quotes you clean & copy show up here.';box.appendChild(e);n.textContent='';cb.hidden=true;return}
 cb.hidden=false;n.textContent=H.length+(H.length===1?' quote':' quotes');
 H.forEach(function(x,i){var r=document.createElement('div');r.className='hr';
  var b=document.createElement('button');b.type='button';b.className='hi';b.title='Copy this quote';
  var sp=document.createElement('span');sp.textContent=x.t;var sm=document.createElement('small');sm.textContent=hwhen(x.at);b.appendChild(sp);b.appendChild(sm);
  b.onclick=function(){$('qf-out').value=x.t;copy(x.t).then(function(ok){toast(ok?'Copied from history.':'Copy failed. Select the text and press Ctrl+C.')})};
  var d=document.createElement('button');d.type='button';d.className='hx';d.title='Remove from history';d.setAttribute('aria-label','Remove from history');d.textContent='\u00d7';
  d.onclick=function(){H.splice(i,1);hsave();hdraw()};
  r.appendChild(b);r.appendChild(d);box.appendChild(r)})}
$('qf-hbtn').onclick=function(){var h=$('qf-hist'),o=h.hidden;h.hidden=!o;this.setAttribute('aria-expanded',o?'true':'false')};
$('qf-hclr').onclick=function(){var b=this;if(!hct){b.textContent='Click again to clear';hct=setTimeout(function(){hct=0;b.textContent='Clear history'},3000);return}
 clearTimeout(hct);hct=0;b.textContent='Clear history';H=[];hsave();hdraw();toast('History cleared.')};
$('qf-trash').onclick=function(){var a=$('qf-in'),o=$('qf-out');if(!a.value&&!o.value){toast('Already empty.');return}a.value='';o.value='';a.focus();toast('Cleared.')};
hdraw();
build();apply();
})();`;
function quoteFormatterHtml(){const cl=document.documentElement.classList,shade=cl.contains('black')?0:cl.contains('dark')?12:98,hue=Math.round(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--h'))||257);
 const js=QF_JS.replace('__SHADE__',()=>shade).replace('__HUE__',()=>hue).replace('/*__CLEAN__*/',()=>cleanQuote.toString());/* the same cleaning code the widget uses */
 return '<!DOCTYPE html>\n<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quote Formatter</title><style>'+QF_CSS+'</style></head><body>'+QF_BODY+'<scr'+'ipt>'+js+'</scr'+'ipt></body></html>'}
function downloadQuoteFormatter(){const u=URL.createObjectURL(new Blob([quoteFormatterHtml()],{type:'text/html;charset=utf-8'})),a=document.createElement('a');
 a.href=u;a.download='quote-formatter.html';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);showToast('Quote Formatter downloaded.')}

/* ---------- Tools download: Quote Formatter + CSAT Calculator in one stand-alone .html ---------- */
const TB_CSS=String.raw`.bundle{width:100%;max-width:1120px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:16px;align-items:start}
.bundle .qf{max-width:none}
.bundle .wide{grid-column:1/-1}
.bundle .wide .tools{border-top:0;padding-top:0;justify-content:center}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.fld{display:flex;flex-direction:column;gap:5px;min-width:0}
.lab{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.num{width:100%;min-width:0;background:var(--surf);color:var(--txt);border:1px solid var(--line);border-radius:10px;padding:9px 12px;font-size:14px;outline:none;transition:background .25s,border-color .15s}
.num:focus{border-color:var(--p);box-shadow:0 0 0 1px var(--p)}
.num[readonly]{opacity:.8;cursor:default}
.res{background:var(--pc);color:var(--on-pc);padding:12px;border-radius:10px;line-height:1.45;transition:background .25s}
.pct{font-size:36px;font-weight:700;line-height:1.05}
.sub{margin-top:4px;font-size:13px;opacity:.85}
.warn{margin-top:6px;font-size:12px;color:#e5484d}
.tally{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.box{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px;border-radius:12px;background:var(--surf);border:1px solid var(--line);transition:background .25s}
.box b{font-size:26px;line-height:1;font-variant-numeric:tabular-nums}
.box.good b{color:#2e9e5b}.box.bad b{color:#e5484d}
.bt{display:flex;gap:8px}
.step{width:44px;height:34px;border-radius:999px;border:1px solid var(--mut);color:var(--p);font-size:19px;line-height:1}
.step:hover,.reset:hover{background:var(--pc)}
.plan{font-size:13px;line-height:1.45;color:var(--mut)}
.reset{width:100%;height:30px;border-radius:999px;border:1px solid var(--mut);color:var(--p);font-size:13px}`;
const TB_BODY=String.raw`<div class="bundle">
<section class="qf" aria-label="Quote Formatter">
<div class="qh"><h1>Quote Formatter</h1><button type="button" class="ibq" id="qf-hbtn" title="History" aria-label="History" aria-expanded="false" aria-controls="qf-hist"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></button><button type="button" class="ibq" id="qf-trash" title="Clear" aria-label="Clear quote formatter"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></svg></button></div>
<div class="hist" id="qf-hist" hidden><div class="hl" id="qf-hl"></div><div class="hf"><span id="qf-hn"></span><button type="button" id="qf-hclr">Clear history</button></div></div>
<textarea class="in" id="qf-in" placeholder="Paste raw messy quote here..." spellcheck="false" aria-label="Raw quote"></textarea>
<textarea class="in" id="qf-out" placeholder="Cleaned output..." readonly aria-label="Cleaned quote"></textarea>
<button type="button" class="go" id="qf-go">Clean &amp; copy</button>
</section>
<section class="qf" aria-label="CSAT Calculator">
<h1>CSAT Calculator</h1>
<div class="row2"><div class="fld"><label class="lab" for="cs-t">Total surveys</label><input type="number" class="num" id="cs-t" min="0" step="1" inputmode="numeric" placeholder="0"></div><div class="fld"><label class="lab" for="cs-g">Total CSAT</label><input type="number" class="num" id="cs-g" min="0" step="1" inputmode="numeric" placeholder="0"></div></div>
<div class="row2"><div class="fld"><label class="lab" for="cs-d">DSAT (auto)</label><input type="text" class="num" id="cs-d" readonly tabindex="-1"></div><div class="fld"><label class="lab" for="cs-goal">Target score (%)</label><input type="number" class="num" id="cs-goal" min="1" max="100" step="1" inputmode="decimal"></div></div>
<div class="res" id="cs-res"></div>
<div class="tally"><div class="box good"><span class="lab">CSAT</span><b id="cs-gn">0</b><div class="bt"><button type="button" class="step" data-k="g-" aria-label="Remove one CSAT">&minus;</button><button type="button" class="step" data-k="g+" aria-label="Add one CSAT">+</button></div></div><div class="box bad"><span class="lab">DSAT</span><b id="cs-dn">0</b><div class="bt"><button type="button" class="step" data-k="d-" aria-label="Remove one DSAT">&minus;</button><button type="button" class="step" data-k="d+" aria-label="Add one DSAT">+</button></div></div></div>
<div class="plan" id="cs-plan" aria-live="polite"></div>
<button type="button" class="reset" id="cs-reset">Reset</button>
</section>
<div class="qf wide">
<div class="tools">
<div class="grp"><label for="qf-shade">Shade</label><input type="range" class="shade" id="qf-shade" min="0" max="100" step="1" value="98" aria-label="Shade from black to white"></div>
<div class="grp"><label>Color</label><div class="sw" id="qf-sw"></div></div>
</div>
<div class="brand">ataraxia</div>
</div>
</div>
<div id="toast" role="status"></div>`;
const TB_JS=String.raw`(function(){
var KEY='ataraxia_csat_calc',tt=0,rt=0;
function $(i){return document.getElementById(i)}
/*__CSAT__*/
var S={total:0,good:0,target:90};
try{var sv=JSON.parse(localStorage.getItem(KEY)||'null');if(sv){S.total=Math.max(0,Math.floor(+sv.total)||0);S.good=Math.max(0,Math.floor(+sv.good)||0);if(sv.target===null)S.target=null;else if(isFinite(+sv.target))S.target=+sv.target}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function toast(m){var t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('show')},2200)}
var ti=$('cs-t'),gi=$('cs-g'),di=$('cs-d'),oi=$('cs-goal'),res=$('cs-res');
function put(i,v){if(document.activeElement!==i)i.value=v}
function paint(){var r=csatCalc(S);
 put(ti,S.total?String(S.total):'');put(gi,S.good?String(S.good):'');put(oi,S.target==null?'':String(S.target));di.value=String(r.d);
 $('cs-gn').textContent=r.c;$('cs-dn').textContent=r.d;
 res.innerHTML=r.t?'<div class="pct">'+csatFmt(r.pct)+'%</div><div class="sub">'+r.c+' CSAT \u00b7 '+r.d+' DSAT \u00b7 '+r.t+' total surveys</div>'+(r.over?'<div class="warn">CSAT cannot be more than total surveys. Counted as '+r.c+'.</div>':''):'Enter your total surveys and total CSAT, or tap + below.';
 $('cs-plan').textContent=csatPlan(r.t,r.c,S.target)}
ti.addEventListener('input',function(){S.total=ti.value===''?0:+ti.value;save();paint()});
gi.addEventListener('input',function(){S.good=gi.value===''?0:+gi.value;save();paint()});
oi.addEventListener('input',function(){S.target=oi.value===''?null:+oi.value;save();paint()});
Array.prototype.forEach.call(document.querySelectorAll('[data-k]'),function(b){b.onclick=function(){var r=csatCalc(S),k=b.dataset.k,t=r.t,c=r.c;
 if(k==='g+'){t++;c++}else if(k==='g-'){if(!c)return;t--;c--}else if(k==='d+')t++;else if(k==='d-'){if(!r.d)return;t--}
 S.total=t;S.good=c;save();ti.value=String(t);gi.value=String(c);paint()}});
var rb=$('cs-reset');rb.onclick=function(){if(!(+S.total||+S.good)){toast('Already at zero.');return}
 if(!rt){rb.textContent='Click again to reset';rt=setTimeout(function(){rt=0;rb.textContent='Reset'},3000);return}
 clearTimeout(rt);rt=0;rb.textContent='Reset';S.total=0;S.good=0;save();ti.value='';gi.value='';paint();toast('Counts reset.')};
paint();
})();`;
function toolsBundleHtml(){const cl=document.documentElement.classList,shade=cl.contains('black')?0:cl.contains('dark')?12:98,hue=Math.round(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--h'))||257);
 const qf=QF_JS.replace('__SHADE__',()=>shade).replace('__HUE__',()=>hue).replace('/*__CLEAN__*/',()=>cleanQuote.toString());/* same cleaning code the widget uses */
 const cs=TB_JS.replace('/*__CSAT__*/',()=>[csatCalc,csatFmt,csatPlan].map(f=>f.toString()).join('\n'));/* same maths the widget uses */
 return '<!DOCTYPE html>\n<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quote Formatter + CSAT Calculator</title><style>'+QF_CSS+'\n'+TB_CSS+'</style></head><body>'+TB_BODY+'<scr'+'ipt>'+qf+'</scr'+'ipt><scr'+'ipt>'+cs+'</scr'+'ipt></body></html>'}
function downloadToolsBundle(){downloadQuoteFormatter();return;const u=URL.createObjectURL(new Blob([toolsBundleHtml()],{type:'text/html;charset=utf-8'})),a=document.createElement('a');
 a.href=u;a.download='quote-formatter-and-csat.html';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);showToast('Quote Formatter + CSAT Calculator downloaded.')}

/* time zone helpers for the calculator */
function tzOffsetMs(ts, tz) {
  const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
    .formatToParts(new Date(ts)).forEach(x => { p[x.type] = +x.value; });
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ts / 1000) * 1000;
}
function wallToUtc(str, tz) { /* "2026-10-19T09:00" read as a clock time in tz -> real instant */
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(str); if (!m) return null;
  const guess = Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]);
  let utc = guess - tzOffsetMs(guess, tz);
  const o2 = tzOffsetMs(utc, tz); utc = guess - o2;
  return utc;
}

function buildCalcWidget(ui, p) {
  p.calcMode = p.calcMode || 'eff';
  ui.innerHTML = '<select class="w-input w-mode" aria-label="Calculator mode">' +
    '<option value="eff">Endorsement effective date (12:01 AM rule)</option>' +
    '<option value="us2ph">Convert US time to PH time</option>' +
    '<option value="ph2us">Convert PH time to US time</option></select>' +
    '<div class="w-row w-inputs"></div>' +
    '<button type="button" class="btn tone sm block w-go">Calculate</button>' +
    '<div class="calc-output">Waiting for input...</div>';
  const mode = ui.querySelector('.w-mode'), wrap = ui.querySelector('.w-inputs'), out = ui.querySelector('.calc-output');
  mode.value = p.calcMode;
  const drawInputs = () => {
    wrap.className = 'w-row w-inputs' + (mode.value === 'eff' ? ' one' : '');
    wrap.innerHTML = mode.value === 'eff' ? '<input type="date" class="w-input w-date" aria-label="Effective date">' :
      '<input type="datetime-local" class="w-input w-date" aria-label="Date and time">' +
      '<select class="w-input w-tz" aria-label="US time zone"><option value="America/New_York">ET</option><option value="America/Chicago">CT</option><option value="America/Denver">MT</option><option value="America/Los_Angeles">PT</option></select>';
  };
  drawInputs();
  mode.onchange = () => { p.calcMode = mode.value; persistLocal(); drawInputs(); out.textContent = 'Waiting for input...'; };
  ui.querySelector('.w-go').onclick = () => {
    const v = ui.querySelector('.w-date').value; if (!v) { out.textContent = 'Pick a date first.'; return; }
    if (mode.value === 'eff') {
      const d = new Date(v + 'T00:00:00'), prev = new Date(d); prev.setDate(prev.getDate() - 1);
      out.innerHTML = '<strong>12:01 AM insurance rule</strong><br><br>If this endorsement is dated <strong>' + d.toLocaleDateString('en-US') + '</strong>, it takes effect at 12:01 AM.<br><br>Practically, coverage begins at midnight the night of <strong>' + prev.toLocaleDateString('en-US') + '</strong>.';
      return;
    }
    const tzSel = ui.querySelector('.w-tz'), us = tzSel.value, usName = tzSel.options[tzSel.selectedIndex].text;
    const fmt = (ts, tz) => new Date(ts).toLocaleString('en-US', { timeZone: tz, dateStyle: 'full', timeStyle: 'short' });
    if (mode.value === 'us2ph') out.innerHTML = 'That translates to<br><strong>' + fmt(wallToUtc(v, us), 'Asia/Manila') + ' (PH time)</strong>.';
    else out.innerHTML = 'That translates to<br><strong>' + fmt(wallToUtc(v, 'Asia/Manila'), us) + ' (' + usName + ')</strong>.';
  };
}

function buildScheduleWidget(ui, p) {
  const S = p.scheduleSettings = Object.assign({ b1: '', lunch: '', b2: '', preWarn: 5, postWarn: 3, active: false }, p.scheduleSettings || {});
  const tidy = v => String(v || '').toUpperCase().replace(/(\d)\s*(AM|PM)/g, '$1 $2').replace(/\s*[-\u2013\u2014]\s*/g, ' - ').replace(/\s+/g, ' ').trim();
  const field = (k, label, ph) => '<div class="w-field"><label class="w-label">' + label + '</label><input type="text" class="w-input" data-k="' + k + '" placeholder="' + ph + '" value="' + escAttr(S[k]) + '" autocomplete="off" spellcheck="false"></div>';
  const view = () => {
    const M = window.SmartScheduleManager;
    if (!S.active) {
      ui.innerHTML = field('b1', '1st break', '10:00 AM - 10:15 AM') + field('lunch', 'Lunch', '12:00 PM - 1:00 PM') + field('b2', '2nd break', '3:00 PM - 3:15 PM') +
        '<div class="w-row w-sep"><div class="w-field"><label class="w-label" title="Minutes before a break to remind you">Pre-break (min)</label><input type="number" min="0" max="60" class="w-input" data-k="preWarn" value="' + escAttr(S.preWarn) + '"></div>' +
        '<div class="w-field"><label class="w-label" title="Minutes you have to come back after you tag. Passing it is a reminder; overbreak only starts after the scheduled end of the break">Return (min)</label><input type="number" min="0" max="60" class="w-input" data-k="postWarn" value="' + escAttr(S.postWarn) + '"></div></div>' +
        '<button type="button" class="btn fill sm block w-save">Save &amp; activate</button>';
      ui.querySelectorAll('input[type=text]').forEach(i => {
        i.addEventListener('paste', () => setTimeout(() => { i.value = tidy(i.value); }, 10));
        i.addEventListener('change', () => { i.value = tidy(i.value); });
      });
      ui.querySelector('.w-save').onclick = () => {
        const get = k => ui.querySelector('[data-k="' + k + '"]').value;
        const vals = { b1: tidy(get('b1')), lunch: tidy(get('lunch')), b2: tidy(get('b2')) };
        const bad = Object.keys(vals).filter(k => vals[k] && M.parseStart(vals[k]) == null);
        if (bad.length || !Object.values(vals).some(Boolean)) { showToast('Use times like 10:00 AM - 10:15 AM.'); return; }
        const pre = parseInt(get('preWarn'), 10), post = parseInt(get('postWarn'), 10);
        Object.assign(S, vals, { preWarn: isNaN(pre) ? 5 : pre, postWarn: isNaN(post) ? 3 : post, active: true });
        persistLocal(); M.evaluate(); view(); M.refreshDots(); setTimeout(() => fitPageHeight(p.id), 0);
      };
    } else {
      const row = (label, v) => '<div class="w-time"><span>' + label + '</span><b>' + escAttr(v || '--') + '</b></div>';
      ui.innerHTML = '<div class="w-title w-ok">Schedule active</div><div class="w-list">' + row('1st break', S.b1) + row('Lunch', S.lunch) + row('2nd break', S.b2) + '</div>' +
        '<button type="button" class="btn out sm block w-edit">Edit schedule</button>';
      ui.querySelector('.w-edit').onclick = () => { S.active = false; persistLocal(); M.evaluate(); view(); M.refreshDots(); setTimeout(() => fitPageHeight(p.id), 0); };
    }
  };
  view();
}

function buildFormatterWidget(ui, p) {
  const H = p.qfHist = Array.isArray(p.qfHist) ? p.qfHist : [];
  ui.innerHTML = '<textarea class="w-input w-in" placeholder="Paste raw messy quote here..." spellcheck="false"></textarea>' +
    '<textarea class="w-input w-out" placeholder="Cleaned output..." readonly></textarea>' +
    '<button type="button" class="btn fill sm block w-go">Clean &amp; copy</button>' +
    '<details class="qh"' + (H.length ? ' open' : '') + '><summary><span>History</span><b class="qh-n"></b></summary>' +
    '<div class="w-list qh-list"></div>' +
    '<div class="si-bar"><span class="si-foot">Added when you press Clean &amp; copy.</span><button type="button" class="btn out xs qh-clr">' + ic('trash') + '<span>Clear</span></button></div></details>';
  const inp = ui.querySelector('.w-in'), out = ui.querySelector('.w-out'), list = ui.querySelector('.qh-list'), cnt = ui.querySelector('.qh-n'), clr = ui.querySelector('.qh-clr');
  let lastPrem = '', tm = 0;
  const save = () => { clearTimeout(tm); tm = setTimeout(persistLocal, 300); };
  const when = t => new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  function paintHist() {
    cnt.textContent = H.length ? String(H.length) : '';
    list.textContent = '';
    if (!H.length) { const e = el('div', 'si-none'); e.textContent = 'No quotes yet.'; list.append(e); return; }
    H.forEach(x => {
      const pv = String(x.text || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 3).join('  |  ').slice(0, 160);
      const row = el('div', 'qh-i');
      row.innerHTML = '<div class="qh-m"><span>' + escAttr(when(x.at)) + '</span>' + (x.prem ? '<b>' + escAttr(x.prem) + '</b>' : '') + '</div>' +
        '<div class="qh-p" title="Click to load this quote back into the boxes">' + escAttr(pv) + '</div>' +
        '<div class="qh-a"><button type="button" class="ib sm qh-c" title="Copy this quote" aria-label="Copy this quote">' + ic('copy') + '</button>' +
        '<button type="button" class="ib sm qh-d" title="Remove from history" aria-label="Remove from history">' + ic('trash') + '</button></div>';
      row.querySelector('.qh-p').onclick = () => { inp.value = x.text; out.value = x.text; lastPrem = quotePremium(x.text); };
      row.querySelector('.qh-c').onclick = () => copyText(x.text, 'Copied from history.');
      row.querySelector('.qh-d').onclick = () => { const i = H.indexOf(x); if (i > -1) H.splice(i, 1); persistLocal(); paintHist(); };
      list.append(row);
    });
  }
  function addHist(text, prem) {
    if (H.length && H[0].text === text) H[0].at = Date.now();
    else { H.unshift({ id: 'q' + rid(), at: Date.now(), text: text, prem: prem || '' }); if (H.length > 30) H.length = 30; }
    save(); paintHist();
  }
  clr.onclick = () => {
    if (!H.length) { showToast('The history is already empty.'); return; }
    const old = H.slice(); H.length = 0; persistLocal(); paintHist();
    showUndo('Quote history cleared', () => { if (!appData.pages.includes(p)) return false; p.qfHist = old; persistLocal(); refreshCard(p.id); });
  };
  inp.addEventListener('input', () => { out.value = cleanQuote(inp.value); const pr = quotePremium(out.value); if (pr && pr !== lastPrem) quotePremiumToChat(pr); lastPrem = pr; });
  ui.querySelector('.w-go').onclick = () => {
    out.value = cleanQuote(inp.value);
    if (!out.value) { showToast('Paste a quote first.'); return; }
    const pr = quotePremium(out.value); if (pr) quotePremiumToChat(pr); lastPrem = pr;
    addHist(out.value, pr);
    copyText(out.value, 'Cleaned & copied to clipboard!');
  };
  paintHist();
}

/* ---------- Schedule Import widget ----------
   Reads the messy text copied from the scheduler (any number of day blocks) and keeps only: Day, Date, Shift hours, and the specific
   entries of that day (Break, Lunch, Meeting, Training, ...). The scheduler runs on US Eastern time; everything is converted to PH time,
   which turns the 10 AM - 7 PM block into the real overnight shift (10 PM - 7 AM) on ONE clean day instead of two split days.
   Later the island will read it through ScheduleImporter.toIslandItems(...) (already prepared, not connected yet). */
/* every IANA time zone + fixed UTC offsets (UTC-12 ... UTC+14), sorted by offset; the original entries stay first. Offsets in the labels are the ones in force today (named zones still follow daylight saving by themselves) */
function schedTZList(base){
 const fo=m=>{const a=Math.abs(m),h=Math.floor(a/60),mm=a%60;return 'UTC'+(m<0?'-':'+')+h+(mm?':'+String(mm).padStart(2,'0'):'')};
 const off=id=>{try{const v=new Intl.DateTimeFormat('en-US',{timeZone:id,timeZoneName:'longOffset'}).formatToParts(new Date()).find(x=>x.type==='timeZoneName').value,m=/GMT([+\-\u2212])(\d\d):?(\d\d)?/.exec(v);return m?(m[1]==='+'?1:-1)*(+m[2]*60+(+m[3]||0)):0}catch(e){return null}};
 const seen=new Set(base.map(t=>t.id)),extra=[];let ids=[];try{ids=Intl.supportedValuesOf('timeZone')}catch(e){}
 ids=ids.concat('UTC');for(let h=-12;h<=14;h++)ids.push(h===0?'UTC':(h>0?'Etc/GMT-'+h:'Etc/GMT+'+(-h)));
 ids.forEach(id=>{if(seen.has(id))return;seen.add(id);const o=off(id);if(o==null)return;const fixed=/^Etc\/GMT[+-]\d+$|^UTC$/.test(id),lab=fixed?fo(o)+' fixed \u00b7 no daylight saving':fo(o)+' \u00b7 '+id.replace(/_/g,' ');extra.push({id,label:lab,short:lab,off:o})});
 extra.sort((a,b)=>a.off-b.off||a.id.localeCompare(b.id));base.forEach(t=>{t.off=off(t.id)});return base.concat(extra)}
window.ScheduleImporter = {
  PH: 'Asia/Manila',
  DEFAULT_TZ: 'America/New_York',
  normTz(tz) { return tz === 'Etc/GMT+4' || tz === 'Etc/GMT+5' ? 'America/New_York' : (tz || this.DEFAULT_TZ); }, /* the old fixed UTC-4 / UTC-5 choices never followed the clock change, so they now mean Eastern with daylight saving */
  TZ: schedTZList([ // where the scheduler's clock is. Eastern follows daylight saving, so the gap to PH is 12 h now and 13 h after the clocks go back
    { id: 'America/New_York', label: 'Eastern (EST/EDT, follows daylight saving)', short: 'Eastern (auto daylight saving)' }
  ]),
  TYPES: [ // how an entry is classified (first match wins). hide = the filler "SHIFT: CHAT AUX" blocks that just fill the gaps, not a specific schedule
    { re: /^SHIFT:/i, hide: true }, { re: /^break\b/i, type: 'break' }, { re: /^lunch\b/i, type: 'lunch' }
  ],
  /* where a title starts inside the text between two times (used to split an attached note like "...AMHuddle Nesting A - mb" from the next title) */
  TITLE_START: /(?:^|\s)(SHIFT:|Break\b|Lunch\b|(?:Meeting|Training|Coaching|Offline|Project|Admin|Callback|Email|PTO|Time Off|Holiday|Absence|Mentoring)\s*-\s)/,
  MONTHS: ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'],

  parse(text) { /* pasted text -> [{ date:'2026-10-21', shift:{ s:'10:00 AM', f:'7:00 PM' }, events:[{ title, type, s, f, note }] }] in the SCHEDULER's own clock */
    const T = '\\d{1,2}:\\d{2}\\s*[AP]M', RNG = '(' + T + ')\\s*-\\s*(' + T + ')', nt = x => String(x).toUpperCase().replace(/\s+/g, ' ').replace(/(\d)(AM|PM)/, '$1 $2').trim();
    const clean = String(text || '').replace(/[\u00a0\u2009\u202f]/g, ' ').replace(/\s+/g, ' ');
    const head = new RegExp('(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\\s+([A-Za-z]+)\\s+(\\d{1,2}),?\\s+(\\d{4})\\s+' + RNG, 'gi');
    const hits = []; let m; while ((m = head.exec(clean))) hits.push({ i: m.index, e: head.lastIndex, m });
    const byDate = new Map();
    hits.forEach((h, k) => {
      const mon = this.MONTHS.indexOf(h.m[2].slice(0, 3).toLowerCase()); if (mon < 0) return;
      const date = h.m[4] + '-' + String(mon + 1).padStart(2, '0') + '-' + String(+h.m[3]).padStart(2, '0');
      let body = clean.slice(h.e, k + 1 < hits.length ? hits[k + 1].i : clean.length);
      const cut = body.search(/\bCCC\s*-\s*\S/); if (cut > -1) body = body.slice(0, cut); // the next block's "CCC - ..." heading
      body = body.replace(new RegExp('Calendar events:\\s*(?:' + RNG + '\\s*\\((?:[^()]|\\([^()]*\\))*\\)\\s*,?\\s*)*', 'i'), ' '); // that list repeats what the timeline below already says
      const re = new RegExp(RNG, 'gi'), pts = []; let r; while ((r = re.exec(body))) pts.push({ i: r.index, e: re.lastIndex, s: nt(r[1]), f: nt(r[2]) });
      const ev = [];
      pts.forEach((pt, j) => {
        const seg = body.slice(j ? pts[j - 1].e : 0, pt.i); let title = seg.trim();
        if (j) { const tm = seg.match(this.TITLE_START), prev = ev[j - 1];
          if (tm) { const at = tm.index + tm[0].length - tm[1].length; prev.note = seg.slice(0, at).trim(); title = seg.slice(at).trim(); }
          else if (/^\s/.test(seg)) { prev.note = ''; } else { prev.note = seg.trim(); title = ''; } }
        ev.push({ title, s: pt.s, f: pt.f, note: '' });
      });
      if (ev.length) ev[ev.length - 1].note = body.slice(pts[pts.length - 1].e).trim();
      const events = [];
      ev.forEach(e => { const t = e.title || 'Event', rule = this.TYPES.find(x => x.re.test(t)); if (rule && rule.hide) return; events.push({ title: t, type: rule ? rule.type : 'other', s: e.s, f: e.f, note: e.note }); });
      byDate.set(date, { date, shift: { s: nt(h.m[5]), f: nt(h.m[6]) }, events }); // pasting the same day twice keeps the later one
    });
    return Array.from(byDate.values()).sort((a, b) => a.date < b.date ? -1 : 1);
  },
  mins(str) { const m = String(str).match(/(\d{1,2}):(\d{2})\s*([AP])M/i); return ((+m[1] % 12) + (m[3].toUpperCase() === 'P' ? 12 : 0)) * 60 + +m[2]; },
  at(date, min, tz) { /* scheduler clock time (minutes after midnight of `date`, may run past 24 h) -> real instant */
    const [y, mo, d] = date.split('-').map(Number), dt = new Date(Date.UTC(y, mo - 1, d + Math.floor(min / 1440))), tod = min % 1440, q = n => String(n).padStart(2, '0');
    return wallToUtc(dt.getUTCFullYear() + '-' + q(dt.getUTCMonth() + 1) + '-' + q(dt.getUTCDate()) + 'T' + q(Math.floor(tod / 60)) + ':' + q(tod % 60), this.normTz(tz));
  },
  ph(ts) { /* PH calendar + clock parts of an instant */
    const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: this.PH, year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ts)).forEach(x => { p[x.type] = x.value; });
    const mon = this.MONTHS.indexOf(p.month.slice(0, 3).toLowerCase()) + 1, h = +p.hour % 24, q = n => String(n).padStart(2, '0');
    return { iso: p.year + '-' + q(mon) + '-' + q(+p.day), weekday: p.weekday, label: p.month + ' ' + p.day + ', ' + p.year, wk3: p.weekday.slice(0, 3), clock: (h % 12 || 12) + ':' + p.minute + (h < 12 ? ' AM' : ' PM') };
  },
  convert(block, tz) { /* one parsed block -> that shift in PH time. A shift that runs past midnight stays ONE day */
    const S = this.mins(block.shift.s); let E = this.mins(block.shift.f); if (E <= S) E += 1440;
    const at = m => this.at(block.date, m, tz), start = at(S), end = at(E), head = this.ph(start);
    const events = block.events.map(e => { let a = this.mins(e.s); if (a < S) a += 1440; let b = this.mins(e.f); if (b <= a) b += 1440; return { title: e.title, type: e.type, note: e.note, start: at(a), end: at(b) }; }).sort((x, y) => x.start - y.start);
    return { iso: head.iso, weekday: head.weekday, label: head.label, start, end, events };
  },
  convertAll(blocks, tz) { return (blocks || []).map(b => this.convert(b, tz || this.DEFAULT_TZ)).sort((a, b) => a.start - b.start); },
  range(a, b) { return this.ph(a).clock + ' \u2013 ' + this.ph(b).clock; }, // the day of each entry is shown in its own column instead of tagging the times
  ACRONYMS: ['mb', 'ci', 'ua', 'ul', 'asc', 'wns', 'ccc', 'qa', 'hr'], // words that are always written in capitals
  tidyNote(str) { /* "self pace training mb" -> "Self-pace Training MB" ; "Huddle Nesting A - mb" -> "Huddle Nesting A - MB" */
    return String(str || '').replace(/\s+/g, ' ').trim().replace(/\bself[\s-]+(?=[a-z])/gi, 'self-').split(' ').map(w => {
      const l = w.toLowerCase(); if (this.ACRONYMS.includes(l.replace(/[^a-z]/g, ''))) return l.toUpperCase();
      if (/^[a-z]$/i.test(w)) return w.toUpperCase(); return l.replace(/[a-z]/, c => c.toUpperCase());
    }).join(' ');
  },
  pagesList() { const D = typeof appData !== 'undefined' ? appData : window.appData; return ((D && D.pages) || []).filter(p => p.isWidget && p.widgetType === 'scheduleimport' && p.importData && p.importData.blocks && p.importData.blocks.length); },
  findSaved() { /* a Schedule Import widget that already holds days that are not finished yet -> { blocks, tz } (the island checks this before it asks for a schedule) */
    const now = Date.now(); let best = null; this.pagesList().forEach(p => { const tz = p.importData.tz || this.DEFAULT_TZ; try { if (this.convertAll(p.importData.blocks, tz).some(d => d.end > now)) best = { blocks: p.importData.blocks, tz }; } catch (e) {} }); return best;
  },
  dropSaved(gone) { /* the island deleted these upcoming days: take them out of the widget too, or the island would reload them */
    let ch = false; this.pagesList().forEach(p => { const tz = p.importData.tz || this.DEFAULT_TZ, keep = p.importData.blocks.filter(b => { try { return !gone.includes(this.convert(b, tz).iso); } catch (e) { return true; } }); if (keep.length !== p.importData.blocks.length) { ch = true; if (keep.length) p.importData.blocks = keep; else delete p.importData; } });
    if (ch) { persistLocal(); if (typeof renderPages === 'function') renderPages(); }
  },
  fixDst() { /* a schedule imported with a fixed UTC-4/-5 zone is off by an hour since the clocks changed: switch it to Eastern and re-send it to the island once */
    const M = window.SmartScheduleManager, bad = t => t === 'Etc/GMT+4' || t === 'Etc/GMT+5'; if (!M) return;
    let blocks = null, ch = false; this.pagesList().forEach(p => { if (bad(p.importData.tz)) { p.importData.tz = this.DEFAULT_TZ; blocks = p.importData.blocks; ch = true; } });
    const c = M.cfg(); if (bad(c.importTz)) { c.importTz = this.DEFAULT_TZ; ch = true; }
    if (blocks && (c.days || []).length) this.sendToIsland(blocks, this.DEFAULT_TZ); else if (ch) persistLocal();
  },
  syncWidgets(blocks, tz) { /* a schedule pasted into the island also fills the Schedule Import widget */
    const D = typeof appData !== 'undefined' ? appData : window.appData; let ch = false; ((D && D.pages) || []).forEach(p => { if (p.isWidget && p.widgetType === 'scheduleimport') { p.importData = { tz, blocks }; ch = true; } });
    if (ch) { persistLocal(); if (typeof renderPages === 'function') renderPages(); }
  },
  status(days, now) { /* per day (same order): 'finished' once its shift has ended, 'active' for the current one (today's, or the overnight shift still running), else 'upcoming' */
    let found = false;
    return (days || []).map(d => { if (now >= d.end) return 'finished'; if (!found && now >= d.start - 6 * 3600000) { found = true; return 'active'; } return 'upcoming'; });
  },
  stLabel(st) { return st === 'active' ? ' - Active' : st === 'finished' ? ' - Finished' : ''; }, // "Wednesday - Active"
  /* CONNECTED TO THE ISLAND: converts the parsed blocks and hands every day that is not finished yet to SmartScheduleManager (this replaces the island's schedule).
     Returns { days, res, allPast }. allPast = every day was already over, so nothing was sent */
  sendToIsland(blocks, tz) {
    const M = window.SmartScheduleManager, days = this.convertAll(blocks, tz), now = Date.now(), live = days.filter(d => d.end > now);
    if (!M) return { days, res: null, allPast: false }; if (!live.length) return { days, res: null, allPast: true };
    M.cfg().importTz = tz; /* the island's paste box starts on the same scheduler time zone */
    const res = M.importItems(this.toIslandItems(live), { replace: true, days: live.map(d => ({ iso: d.iso, start: d.start, end: d.end })) });
    return { days, res, allPast: false };
  },
  /* schedule entries in the shape SmartScheduleManager.importItems() takes. day = the PH date the shift starts on */
  toIslandItems(days) {
    const out = []; (days || []).forEach(d => d.events.forEach(e => { const st = this.ph(e.start); out.push({ iid: 'imp|' + d.iso + '|' + Math.round(e.start / 60000) + '|' + e.title, name: e.title, type: e.type, start: st.clock, len: Math.max(1, Math.round((e.end - e.start) / 60000)), day: [d.iso], note: this.tidyNote(e.note) }); })); return out;
  }
};

function buildScheduleImportWidget(ui, p) {
  const SI = window.ScheduleImporter, esc = escAttr; let pasting = false;
  const has = () => !!(p.importData && p.importData.blocks && p.importData.blocks.length);
  const tzOpts = cur => (cur = SI.normTz(cur), SI.TZ).map(t => '<option value="' + t.id + '"' + (t.id === cur ? ' selected' : '') + '>' + esc(t.label) + '</option>').join('');
  const refit = () => setTimeout(() => fitPageHeight(p.id), 0);
  let cur = [], stat = [];
  const otRow = d => { const M = window.SmartScheduleManager, o = M && (M.cfg().ot || {})[d.iso]; return o && o.end > o.start ? '<div class="si-ev ot si-ot"><span class="t">' + esc(SI.range(o.start, o.end)) + '</span><span class="n"><b>Overtime</b></span><span class="d">' + esc(SI.ph(o.start).weekday) + '</span></div>' : ''; }; /* overtime logged by the island, shown under the finished day */
  const send = (blocks, tz) => { const r = SI.sendToIsland(blocks, tz); if (r.allPast) showToast('Those days have already finished, so nothing was sent to the island.'); else if (r.res && r.res.skipped.length) showToast(r.res.skipped.length + ' entr' + (r.res.skipped.length === 1 ? 'y' : 'ies') + ' could not be read by the island.'); };
  const paint = () => { stat = SI.status(cur, Date.now()); ui.querySelectorAll('.si-day').forEach((n, i) => { n.className = 'si-day ' + stat[i]; const s = n.querySelector('.si-st'); if (s) { s.className = 'si-st ' + stat[i]; s.textContent = SI.stLabel(stat[i]); } const h = cur[i] ? otRow(cur[i]) : '', old = n.querySelector('.si-ot'); if (h) { if (old) old.outerHTML = h; else n.insertAdjacentHTML('beforeend', h); } else if (old) old.remove(); }); };
  window.widgetIntervals[p.id] = setInterval(() => { if (!document.hidden && cur.length && ui.querySelector('.si-day')) paint(); }, 10000); /* Active / Finished / Overtime follow the clock */
  const paste = () => {
    ui.innerHTML = '<div class="w-title">Import schedule</div>' +
      '<div class="w-field"><label class="w-label">Paste everything from the scheduler</label><textarea class="w-input w-paste" style="min-height:170px" placeholder="Paste all your day blocks here (any number of days). Everything except the day, date, shift and your specific schedules is ignored." spellcheck="false"></textarea></div>' +
      '<div class="w-field"><label class="w-label">Scheduler time zone</label><select class="w-input w-tz" aria-label="Scheduler time zone">' + tzOpts((p.importData && p.importData.tz) || SI.DEFAULT_TZ) + '</select></div>' +
      '<button type="button" class="btn fill sm block w-go">Import Schedule</button>' + (has() ? '<button type="button" class="btn out sm block w-back">Cancel</button>' : '');
    ui.querySelector('.w-go').onclick = () => {
      const blocks = SI.parse(ui.querySelector('.w-paste').value);
      if (!blocks.length) { showToast('No schedule found. Paste the full text, starting from the "CCC - ..." line.'); return; }
      p.importData = { tz: ui.querySelector('.w-tz').value, blocks }; pasting = false; persistLocal(); send(blocks, p.importData.tz); result(); refit();
    };
    const b = ui.querySelector('.w-back'); if (b) b.onclick = () => { pasting = false; result(); refit(); };
  };
  const result = () => {
    if (!has() || pasting) { paste(); return; }
    const tz = p.importData.tz || SI.DEFAULT_TZ, days = SI.convertAll(p.importData.blocks, tz); cur = days; stat = SI.status(days, Date.now());
    const off = days.length ? +(tzOffsetMs(days[0].start, tz) / 36e5).toFixed(2) : 0;
    ui.innerHTML = '<div class="si-bar"><div class="w-title w-ok">Schedule imported \u00b7 ' + days.length + (days.length === 1 ? ' day' : ' days') + '</div></div>' +
      days.map((d, i) => '<div class="si-day ' + stat[i] + '"><div class="si-h"><b>' + esc(d.weekday) + '<span class="si-st ' + stat[i] + '">' + SI.stLabel(stat[i]) + '</span></b><span>' + esc(d.label) + '</span></div>' +
        '<div class="si-shift"><span>Shift</span><b>' + esc(SI.range(d.start, d.end)) + '</b></div>' +
        (d.events.length ? d.events.map(e => '<div class="si-ev ' + e.type + '"><span class="t">' + esc(SI.range(e.start, e.end)) + '</span><span class="n"><b' + (e.note ? ' class="has-note" title="' + esc(SI.tidyNote(e.note)) + '"' : '') + '>' + esc(e.title) + '</b></span><span class="d">' + esc(SI.ph(e.start).weekday) + '</span></div>').join('') : '<div class="si-none">No specific schedules this day.</div>') + otRow(d) + '</div>').join('') +
      '<div class="w-field"><label class="w-label">Scheduler time zone</label><select class="w-input w-tz" aria-label="Scheduler time zone">' + tzOpts(tz) + '</select></div>' +
      '<div class="si-foot">Shown in PH time. Scheduler clock: UTC' + (off >= 0 ? '+' : '') + off + ' on the first day.</div>' +
      '<button type="button" class="btn out sm block w-new">Paste new schedule</button>';
    ui.querySelector('.w-tz').onchange = e => { p.importData.tz = e.target.value; persistLocal(); send(p.importData.blocks, p.importData.tz); result(); refit(); };
    ui.querySelector('.w-new').onclick = () => { pasting = true; paste(); refit(); };
  };
  result();
}

/* ---------- CSAT Calculator ----------
   score = CSAT / total surveys. DSAT = total - CSAT. 9 CSAT of 10 = 90%, 1 CSAT + 1 DSAT = 50%.
   Needed CSATs for a target g%: (c + x) / (t + x) >= g / 100  ->  x >= (g*t - 100*c) / (100 - g) */
function csatCalc(S){const t=Math.max(0,Math.floor(+S.total)||0),gd=Math.max(0,Math.floor(+S.good)||0),c=Math.min(gd,t);return{t,c,d:t-c,over:gd>t,pct:t?c/t*100:null}}
function csatFmt(v){return String(Math.round(v*100)/100)}
function csatPlan(t,c,g){g=+g;if(!t)return'';if(!(g>0&&g<=100))return'Set a target between 1 and 100.';
 const pct=c/t*100,gs=csatFmt(g);
 if(pct>=g-1e-9){const y=Math.floor(100*c/g-t+1e-9);return y>0?'At or above '+gs+'%. You can take '+y+' more DSAT'+(y>1?'s':'')+' before dropping below it.':'At or above '+gs+'%, but one more DSAT would drop you below it.'}
 if(g>=100)return'100% is out of reach while a DSAT is on the board.';
 const x=Math.max(1,Math.ceil((g*t-100*c)/(100-g)-1e-9));
 return 'You need '+x+' more CSAT'+(x>1?'s':'')+' (with no new DSAT) to reach '+gs+'%: '+(c+x)+' CSAT of '+(t+x)+' surveys = '+csatFmt((c+x)/(t+x)*100)+'%.'}
function buildCsatWidget(ui,p){
 const S=p.csat=Object.assign({total:0,good:0,target:90},p.csat||{});let tm=0;const tr=f=>{const b=csatCalc(S);f();const a=csatCalc(S);csatLogAdd(a.c-b.c,a.d-b.d)};
 const btn=(k,t,l)=>'<button type="button" class="btn out xs" data-k="'+k+'" aria-label="'+l+'">'+t+'</button>';
 ui.innerHTML='<div class="w-title">CSAT Calculator</div>'+
  '<div class="w-row"><div class="w-field"><label class="w-label">Total surveys</label><input type="number" class="w-input cs-t" min="0" step="1" inputmode="numeric" placeholder="0"></div>'+
  '<div class="w-field"><label class="w-label">Total CSAT</label><input type="number" class="w-input cs-g" min="0" step="1" inputmode="numeric" placeholder="0"></div></div>'+
  '<div class="w-row"><div class="w-field"><label class="w-label">DSAT (auto)</label><input type="text" class="w-input cs-d" readonly tabindex="-1" aria-label="DSAT, worked out for you"></div>'+
  '<div class="w-field"><label class="w-label">Target score (%)</label><input type="number" class="w-input cs-goal" min="1" max="100" step="1" inputmode="decimal"></div></div>'+
  '<div class="calc-output cs-res"></div>'+
  '<div class="cs-tally"><div class="cs-box good"><span class="w-label">CSAT</span><b class="cs-gn">0</b><div class="cs-btns">'+btn('g-','&minus;','Remove one CSAT')+btn('g+','+','Add one CSAT')+'</div></div>'+
  '<div class="cs-box bad"><span class="w-label">DSAT</span><b class="cs-dn">0</b><div class="cs-btns">'+btn('d-','&minus;','Remove one DSAT')+btn('d+','+','Add one DSAT')+'</div></div></div>'+
  '<div class="cs-plan" aria-live="polite"></div>'+
  '<button type="button" class="btn out xs block cs-reset">Reset</button>'+
  '<div class="sum-sep"></div><div class="sum-aht"></div>';
 const q=s=>ui.querySelector(s),ti=q('.cs-t'),gi=q('.cs-g'),di=q('.cs-d'),oi=q('.cs-goal'),res=q('.cs-res'),ah=q('.sum-aht');
 const save=()=>{clearTimeout(tm);tm=setTimeout(persistLocal,300)};
 const put=(i,v)=>{if(document.activeElement!==i)i.value=v};
 function paint(){const r=csatCalc(S);
  put(ti,S.total?String(S.total):'');put(gi,S.good?String(S.good):'');put(oi,S.target==null?'':String(S.target));di.value=String(r.d);
  q('.cs-gn').textContent=r.c;q('.cs-dn').textContent=r.d;
  res.innerHTML=r.t?'<div class="cs-pct">'+csatFmt(r.pct)+'%</div><div class="cs-sub">'+r.c+' CSAT \u00b7 '+r.d+' DSAT \u00b7 '+r.t+' total surveys</div>'+(r.over?'<div class="cs-warn">CSAT cannot be more than total surveys. Counted as '+r.c+'.</div>':''):'Enter your total surveys and total CSAT, or tap + below.';
  q('.cs-plan').textContent=csatPlan(r.t,r.c,S.target);paintSumHead(ui,p)}
 /* Average Handling Time: this month's finished chats (saved with the workspace, so it syncs like everything else) */
 function aht(){const M=window.SmartScheduleManager,t0=sumMonthStart(),L=(appData.chatLog||[]).filter(x=>x.at>=t0),n=L.length,avg=n?L.reduce((a,x)=>a+x.ms,0)/n:0,
  K=(appData.csatLog||[]).filter(x=>x.t>=t0),c=K.reduce((a,x)=>a+x.c,0),d=K.reduce((a,x)=>a+x.d,0),sg=v=>(v>0?'+':'')+v;
  ah.innerHTML='<div class="sum-th"><div class="w-title">Average Handling Time</div><button type="button" class="btn out xs sum-arch" title="Past months. Saved here automatically when a month ends."><svg viewBox="0 0 24 24"><path d="M3 4h18v4H3zM5 8v12h14V8M10 12h4"/></svg>Archive</button></div>'+
   '<div class="cs-tally"><div class="cs-box"><span class="w-label">Chats handled</span><b>'+n+'</b></div><div class="cs-box"><span class="w-label">Avg handling time</span><b>'+(n?M.clk(avg):'--:--')+'</b></div></div>'+
   '<div class="cs-tally"><div class="cs-box good"><span class="w-label">CSAT gained</span><b>'+sg(c)+'</b></div><div class="cs-box bad"><span class="w-label">DSAT gained</span><b>'+sg(d)+'</b></div></div>'+
   '<div class="w-label">History</div><div class="w-list sum-hist">'+(n?L.slice().reverse().map(x=>'<div class="w-time" data-id="'+escAttr(x.id)+'"><span>'+escAttr(x.name)+' \u00b7 '+M.phFmt(x.at)+'</span><b>'+M.clk(x.ms)+'</b><button type="button" class="ib sm ed" title="Edit handling time" aria-label="Edit '+escAttr(x.name)+'">'+ic('pen')+'</button><button type="button" class="ib sm" title="Remove from history" aria-label="Remove '+escAttr(x.name)+' from history">'+ic('trash')+'</button></div>').join(''):'<div class="si-none">No chats finished yet.</div>')+'</div>';
  ah.querySelector('.sum-arch').onclick=openSumArchive;
  ah.querySelectorAll('.w-time .ed').forEach(b=>b.onclick=()=>openChatLogEdit(b.closest('.w-time').dataset.id));
  ah.querySelectorAll('.w-time .ib:not(.ed)').forEach(b=>b.onclick=async()=>{const id=b.closest('.w-time').dataset.id,x=(appData.chatLog||[]).find(y=>y.id===id);if(!x)return;
   if(!await askConfirm('Remove "'+x.name+'" ('+M.clk(x.ms)+') from the history? It will no longer count toward your total or average.','Remove','Remove from history'))return;
   appData.chatLog=appData.chatLog.filter(y=>y.id!==id);persistLocal();refreshReports()});
  paintSumHead(ui,p)}
 ui._aht=aht;
 ti.addEventListener('input',()=>{tr(()=>{S.total=ti.value===''?0:+ti.value});save();paint()});
 gi.addEventListener('input',()=>{tr(()=>{S.good=gi.value===''?0:+gi.value});save();paint()});
 oi.addEventListener('input',()=>{S.target=oi.value===''?null:+oi.value;save();paint()});
 [ti,gi,oi].forEach(i=>i.addEventListener('blur',()=>{clearTimeout(tm);persistLocal()}));
 ui.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const r=csatCalc(S),k=b.dataset.k;let t=r.t,c=r.c;
  if(k==='g+'){t++;c++}else if(k==='g-'){if(!c)return;t--;c--}else if(k==='d+')t++;else if(k==='d-'){if(!r.d)return;t--}
  tr(()=>{S.total=t;S.good=c});persistLocal();ti.value=String(t);gi.value=String(c);paint()});
 q('.cs-reset').onclick=()=>{const o={total:S.total,good:S.good};if(!(+S.total||+S.good)){showToast('Already at zero.');return}
  S.total=0;S.good=0;persistLocal();ti.value='';gi.value='';paint();
  showUndo('CSAT counts reset',()=>{if(!appData.pages.includes(p))return false;p.csat.total=o.total;p.csat.good=o.good;persistLocal();refreshCard(p.id)})};
 aht();paint()}

/* ---------- Scratch Pad widget ---------- */
function buildScratchWidget(ui,p){
 ui.innerHTML='<textarea class="w-input w-pad" placeholder="Jot anything here..." spellcheck="false" aria-label="Scratch pad"></textarea>'+
  '<div class="si-bar"><span class="si-foot">Saved with your workspace.</span><button type="button" class="btn out xs w-clr">'+ic('trash')+'<span>Clear</span></button></div>';
 const ta=ui.querySelector('.w-pad');let tm=0;ta.value=p.scratch||'';
 ta.addEventListener('input',()=>{p.scratch=ta.value;clearTimeout(tm);tm=setTimeout(persistLocal,400)});
 ta.addEventListener('blur',()=>{clearTimeout(tm);persistLocal()});
 ui.querySelector('.w-clr').onclick=()=>{const old=ta.value;if(!old.trim()){showToast('The scratch pad is already empty.');return}
  ta.value='';p.scratch='';clearTimeout(tm);persistLocal();
  showUndo('Scratch pad cleared',()=>{if(!appData.pages.includes(p))return false;p.scratch=old;persistLocal();refreshCard(p.id)})}}

/* ---------- Calculator widget: works like the phone's basic calculator, with a history ---------- */
function buildKCalcWidget(ui, p) {
  const H = p.calcHist = Array.isArray(p.calcHist) ? p.calcHist : [];
  const SYM = { '+': '+', '-': '\u2212', '*': '\u00d7', '/': '\u00f7' };
  const rows = [['AC', 'fn', 'AC'], ['neg', 'fn', '\u00b1'], ['pct', 'fn', '%'], ['/', 'op', '\u00f7'],
    ['7', '', '7'], ['8', '', '8'], ['9', '', '9'], ['*', 'op', '\u00d7'],
    ['4', '', '4'], ['5', '', '5'], ['6', '', '6'], ['-', 'op', '\u2212'],
    ['1', '', '1'], ['2', '', '2'], ['3', '', '3'], ['+', 'op', '+'],
    ['0', 'z', '0'], ['.', '', '.'], ['=', 'op', '=']];
  ui.innerHTML = '<div class="kc" tabindex="0" aria-label="Calculator. You can type on the keyboard.">' +
    '<div class="kc-disp"><div class="kc-top"><span class="kc-expr"></span><button type="button" class="ib sm kc-cp" title="Copy the number" aria-label="Copy the number">' + ic('copy') + '</button><button type="button" class="ib sm kc-bk" title="Delete the last digit (Backspace)" aria-label="Delete the last digit"><svg viewBox="0 0 24 24"><path d="M21 5H9l-6 7 6 7h12zM17 9l-6 6M11 9l6 6"/></svg></button></div><div class="kc-num" aria-live="polite">0</div></div>' +
    '<div class="kc-pad">' + rows.map(r => '<button type="button" class="kc-k ' + r[1] + '" data-k="' + r[0] + '">' + r[2] + '</button>').join('') + '</div>' +
    '<div class="kc-hh"><div class="w-label">History</div><button type="button" class="btn out xs kc-clr">' + ic('trash') + '<span>Clear</span></button></div>' +
    '<div class="w-list kc-hist"></div></div>';
  const root = ui.querySelector('.kc'), num = ui.querySelector('.kc-num'), ex = ui.querySelector('.kc-expr'), hist = ui.querySelector('.kc-hist');
  const keys = [...ui.querySelectorAll('.kc-k')], acK = ui.querySelector('[data-k="AC"]');
  let cur = '0', acc = null, op = null, fresh = true, lastOp = null, lastB = null, err = false, tm = 0;
  const save = () => { clearTimeout(tm); tm = setTimeout(persistLocal, 400); };
  const norm = n => parseFloat(n.toPrecision(12));
  const str = n => String(norm(n));
  const calc = (a, o, b) => o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : (b === 0 ? NaN : a / b);
  const group = s => { if (s === 'Error') return s; const neg = s[0] === '-'; if (neg) s = s.slice(1); const parts = s.split('.'); let r = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); if (parts.length > 1) r += '.' + parts[1]; return (neg ? '-' : '') + r; };
  const reset = () => { cur = '0'; acc = null; op = null; fresh = true; lastOp = null; lastB = null; err = false; };
  const fail = () => { cur = 'Error'; err = true; acc = null; op = null; lastOp = null; fresh = true; };
  function digit(d) { if (err) reset(); if (fresh) { cur = d; fresh = false; } else if (cur.replace(/[-.]/g, '').length < 15) cur = cur === '0' ? d : cur === '-0' ? '-' + d : cur + d; }
  function dot() { if (err) reset(); if (fresh) { cur = '0.'; fresh = false; } else if (cur.indexOf('.') < 0) cur += '.'; }
  function setOp(o) {
    if (err) return; const v = parseFloat(cur);
    if (op && !fresh) { const r = calc(acc, op, v); if (!isFinite(r)) { fail(); return; } acc = norm(r); cur = str(acc); } else if (!op) acc = v;
    op = o; fresh = true; lastOp = null;
  }
  function equals() {
    if (err) return; let a, o, b;
    if (op) { a = acc; o = op; b = parseFloat(cur); } else if (lastOp) { a = parseFloat(cur); o = lastOp; b = lastB; } else return;
    const r = calc(a, o, b); if (!isFinite(r)) { fail(); return; }
    const res = norm(r);
    H.unshift({ e: group(str(a)) + ' ' + SYM[o] + ' ' + group(str(b)), r: String(res) }); if (H.length > 40) H.length = 40; save(); paintHist();
    lastOp = o; lastB = b; acc = null; op = null; cur = String(res); fresh = true;
  }
  function pct() { if (err) return; const v = parseFloat(cur); cur = str(op && acc != null ? acc * v / 100 : v / 100); fresh = true; }
  function neg() { if (err) return; if (cur === '0' && fresh) { cur = '-0'; fresh = false; } else cur = cur[0] === '-' ? cur.slice(1) : '-' + cur; }
  function back() { if (err || fresh) return; cur = cur.length > 1 && !(cur.length === 2 && cur[0] === '-') ? cur.slice(0, -1) : '0'; }
  function clear() { if (!err && !fresh && cur !== '0') { cur = '0'; fresh = true; } else reset(); }
  function paint() {
    const t = group(cur); num.textContent = t; num.style.fontSize = t.length > 14 ? '24px' : t.length > 11 ? '30px' : t.length > 8 ? '36px' : '';
    ex.textContent = op && acc != null ? group(str(acc)) + ' ' + SYM[op] : '';
    acK.textContent = (!err && !fresh && cur !== '0') ? 'C' : 'AC';
    keys.forEach(k => k.classList.toggle('on', !!op && fresh && k.dataset.k === op));
  }
  function paintHist() {
    hist.textContent = '';
    if (!H.length) { const e = el('div', 'si-none'); e.textContent = 'No calculations yet.'; hist.append(e); return; }
    H.forEach(x => {
      const r = el('div', 'kc-h'); r.title = 'Click to use this result';
      r.innerHTML = '<span>' + escAttr(x.e) + ' =</span><b>' + escAttr(group(x.r)) + '</b>';
      r.onclick = () => { err = false; cur = x.r; fresh = true; paint(); root.focus(); };
      hist.append(r);
    });
  }
  const press = k => {
    if (/^\d$/.test(k)) digit(k); else if (k === '.') dot(); else if ('+-*/'.indexOf(k) > -1 && k.length === 1) setOp(k);
    else if (k === '=') equals(); else if (k === 'AC') clear(); else if (k === 'neg') neg(); else if (k === 'pct') pct();
    paint();
  };
  keys.forEach(b => b.onclick = () => press(b.dataset.k));
  ui.querySelector('.kc-bk').onclick = () => { back(); paint(); };
  ui.querySelector('.kc-cp').onclick = () => { if (err) return; copyText(cur, 'Copied ' + group(cur)); };
  ui.querySelector('.kc-clr').onclick = () => {
    if (!H.length) { showToast('The history is already empty.'); return; }
    const old = H.slice(); H.length = 0; persistLocal(); paintHist();
    showUndo('Calculator history cleared', () => { if (!appData.pages.includes(p)) return false; p.calcHist = old; persistLocal(); refreshCard(p.id); });
  };
  root.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (/^\d$/.test(k)) digit(k); else if (k === '.' || k === ',') dot(); else if (k === '+' || k === '-' || k === '*' || k === '/') setOp(k);
    else if (k === 'x' || k === 'X') setOp('*'); else if (k === 'Enter' || k === '=') equals(); else if (k === 'Escape') reset();
    else if (k === 'Backspace') back(); else if (k === '%') pct(); else return;
    e.preventDefault(); e.stopPropagation(); paint();
  });
  paint(); paintHist();
}

/* ---------- AHT Goal widget: how many short chats bring your average down to a goal ----------
   (n * current + m * d) / (n + m) = goal   ->   m = n * (current - goal) / (goal - d)   (rounded up so the goal is really reached) */
function buildAhtGoalWidget(ui, p) {
  const S = p.ahtGoal = Object.assign({ n: '', cur: '', goal: '10:00', d: null }, p.ahtGoal || {});
  ui.innerHTML = '<div class="w-title">AHT Goal Calculator</div>' +
    '<div class="w-row"><div class="w-field"><label class="w-label">Total chats</label><input type="number" class="w-input ah-n" min="0" step="1" inputmode="numeric" placeholder="0"></div>' +
    '<div class="w-field"><label class="w-label">Current AHT (mm:ss)</label><input type="text" class="w-input ah-cur" inputmode="numeric" placeholder="12:30" autocomplete="off"></div></div>' +
    '<div class="w-field"><label class="w-label">Goal AHT (mm:ss)</label><input type="text" class="w-input ah-goal" inputmode="numeric" placeholder="10:00" autocomplete="off"></div>' +
    '<div class="calc-output"><div class="ah-msg" aria-live="polite"></div>' +
    '<div class="ah-line">You need <b class="ah-m">--</b> chats that are around <input type="text" class="w-input ah-d" inputmode="numeric" placeholder="05:00" autocomplete="off" aria-label="Around how many minutes each of those chats takes"> minutes to reach <b class="ah-g">--:--</b> AHT.</div>' +
    '<div class="ah-sub"></div></div>';
  const q = s => ui.querySelector(s), ni = q('.ah-n'), ci = q('.ah-cur'), gi = q('.ah-goal'), di = q('.ah-d'), mEl = q('.ah-m'), gEl = q('.ah-g'), msg = q('.ah-msg'), sub = q('.ah-sub');
  let tm = 0; const save = () => { clearTimeout(tm); tm = setTimeout(persistLocal, 300); };
  const secs = s => { const ms = parseHandle(s); return ms && ms > 0 ? ms / 1000 : null; };
  const fs = s => sumClk(Math.round(s) * 1000);
  function paint() {
    const n = Math.floor(+S.n), a = secs(S.cur), g = secs(S.goal), auto = g ? Math.round(g / 2) : 0, d = S.d != null ? secs(S.d) : (auto || null);
    if (document.activeElement !== di) di.value = S.d != null ? S.d : (auto ? fs(auto) : '');
    gEl.textContent = g ? fs(g) : '--:--'; msg.textContent = ''; sub.textContent = ''; let m = null;
    if (!(n > 0) || !a || !g) msg.textContent = 'Enter your total chats, current AHT and goal AHT (minutes:seconds).';
    else if (a <= g) msg.textContent = 'You are already at or under your goal (' + fs(a) + ' vs ' + fs(g) + '). Nothing to catch up on.';
    else if (!d || d >= g) msg.textContent = 'The chats you add have to be shorter than the goal (' + fs(g) + '). Change the "around" time.';
    else { m = Math.ceil(n * (a - g) / (g - d) - 1e-9); sub.textContent = 'AHT after those ' + m + ' chats: ' + fs((n * a + m * d) / (n + m)) + ' over ' + (n + m) + ' chats.'; }
    mEl.textContent = m == null ? '--' : String(m);
  }
  ni.value = S.n; ci.value = S.cur; gi.value = S.goal;
  ni.addEventListener('input', () => { S.n = ni.value; save(); paint(); });
  ci.addEventListener('input', () => { S.cur = ci.value; save(); paint(); });
  gi.addEventListener('input', () => { S.goal = gi.value; save(); paint(); });
  di.addEventListener('input', () => { S.d = di.value.trim() === '' ? null : di.value; save(); paint(); });
  [ni, ci, gi, di].forEach(i => i.addEventListener('blur', () => { clearTimeout(tm); persistLocal(); paint(); }));
  paint();
}

/* ---------- Checklist widget: items are read-only. Right-click the widget > Edit checklist to add, edit or delete items. Reset unchecks everything ---------- */
const ckEditing = new Set();/* checklists currently being edited (not saved: every checklist opens locked) */
function toggleChecklistEdit(id) { if (ckEditing.has(id)) ckEditing.delete(id); else ckEditing.add(id); refreshCard(id); }
function buildChecklistWidget(ui, p) {
  const L = p.checklist = Array.isArray(p.checklist) ? p.checklist : [];
  ui.innerHTML = '<div class="ck-add"><input type="text" class="w-input ck-in" placeholder="Add an item and press Enter..." autocomplete="off" maxlength="300" aria-label="New checklist item"><button type="button" class="btn fill ck-addb" title="Add" aria-label="Add item">' + ic('plus') + '</button></div>' +
    '<div class="w-list ck-list"></div>' +
    '<div class="si-bar"><span class="si-foot ck-count"></span><button type="button" class="btn out xs ck-reset" title="Uncheck everything">' + ic('fit') + '<span>Reset</span></button><button type="button" class="btn fill xs ck-done">Done</button></div>';
  const inp = ui.querySelector('.ck-in'), list = ui.querySelector('.ck-list'), cnt = ui.querySelector('.ck-count');
  const editing = () => ckEditing.has(p.id); ui.classList.toggle('ck-editing', editing());
  let tm = 0; const save = () => { clearTimeout(tm); tm = setTimeout(persistLocal, 300); };
  const count = () => { const d = L.filter(x => x.d).length; cnt.innerHTML = (L.length ? d + ' of ' + L.length + ' done' : '') + '<span class="ck-hint">' + (L.length ? ' \u00b7 ' : '') + 'right-click an item'+'</span>'; };
  const closeMenu = () => { document.querySelectorAll('.ck-menu').forEach(m => m.remove()); };
  function openMenu(e, it, tx) {
    e.preventDefault(); e.stopPropagation(); closeMenu();
    const m = el('div', 'ck-menu'); m.setAttribute('role', 'menu');
    const mk = (label, fn, cls) => { const b = el('button', 'ck-mi' + (cls ? ' ' + cls : ''), label); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.onclick = ev => { ev.stopPropagation(); closeMenu(); fn(); }; m.append(b); };
    mk('Edit', () => startEdit(it, tx));
    mk('Delete', () => { const i = L.indexOf(it); if (i > -1) L.splice(i, 1); persistLocal(); paint(); }, 'danger');
    document.body.append(m);
    const r = m.getBoundingClientRect();
    m.style.left = Math.max(4, Math.min(e.clientX, innerWidth - r.width - 4)) + 'px';
    m.style.top = Math.max(4, Math.min(e.clientY, innerHeight - r.height - 4)) + 'px';
    const off = ev => { if (m.contains(ev.target)) return; closeMenu(); document.removeEventListener('pointerdown', off, true); document.removeEventListener('keydown', esc, true); window.removeEventListener('scroll', off, true); };
    const esc = ev => { if (ev.key === 'Escape') off({ target: document.body }); };
    setTimeout(() => { document.addEventListener('pointerdown', off, true); document.addEventListener('keydown', esc, true); window.addEventListener('scroll', off, true); }, 0);
  }
  function startEdit(it, tx) {
    /* the name is plain text until Edit is chosen: only then does it become a text box */
    const row = tx.parentNode, inpEl = document.createElement('input'); inpEl.type = 'text'; inpEl.className = 'ck-t editing'; inpEl.value = it.t; inpEl.maxLength = 300; inpEl.spellcheck = false; inpEl.setAttribute('aria-label', 'Edit checklist item');
    row.replaceChild(inpEl, tx); inpEl.focus(); inpEl.select();
    let done = false;
    const finish = keep => { if (done) return; done = true; const v = inpEl.value.trim(); if (keep && v) it.t = v.slice(0, 300); persistLocal(); paint(); };
    inpEl.onblur = () => finish(true);
    inpEl.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); finish(true); } else if (e.key === 'Escape') { e.preventDefault(); finish(false); } };
  }
  function paint() {
    list.textContent = '';
    if (!L.length) { const e = el('div', 'si-none'); e.textContent = 'Nothing here yet.'; list.append(e); }
    L.forEach(it => {
      const row = el('div', 'ck-i' + (it.d ? ' done' : '')), cb = document.createElement('input'), tx = document.createElement('span');
      cb.type = 'checkbox'; cb.checked = !!it.d; cb.setAttribute('aria-label', it.t);
      tx.className = 'ck-t'; tx.textContent = it.t;
      cb.onchange = () => { it.d = cb.checked; row.classList.toggle('done', it.d); save(); count(); };
      tx.onclick = () => cb.click();
      row.oncontextmenu = e => { if (editing()) openMenu(e, it, tx); };
      row.append(cb, tx); list.append(row);
    });
    count();
  }
  function add() {
    const t = inp.value.trim(); if (!t) return;
    L.push({ id: 'k' + rid(), t: t.slice(0, 300), d: false }); inp.value = ''; persistLocal(); paint(); list.scrollTop = list.scrollHeight; inp.focus();
  }
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
  ui.querySelector('.ck-addb').onclick = add;
  ui.querySelector('.ck-done').onclick = () => toggleChecklistEdit(p.id);
  ui.querySelector('.ck-reset').onclick = () => {
    if (!L.some(x => x.d)) { showToast('Nothing is checked.'); return; }
    const old = L.map(x => Object.assign({}, x)); L.forEach(x => { x.d = false; });
    persistLocal(); paint();
    showUndo('Checklist reset', () => { if (!appData.pages.includes(p)) return false; p.checklist = old; persistLocal(); refreshCard(p.id); });
  };
  paint();
}

/* ---------- Daily Summary: month-to-date numbers, month-end reset and the archive ----------
   Everything lives inside appData (the CSAT counts in the widget, chatLog, csatLog, sumMonth, sumArchive), so it is saved on this device and synced with the rest of your workspace.
   Months follow the island's time zone. When a new month starts: the old month's AHT + CSAT is written to sumArchive (with the time it was recorded), the CSAT counts go back to 0
   (the target stays) and last month's chats leave the history. */
function sumMonthKey(ts){return window.SmartScheduleManager.dayOf(ts==null?Date.now():ts).slice(0,7)}
function sumMonthStart(){return window.SmartScheduleManager.todAt(sumMonthKey()+'-01',0)}
function sumClk(ms){const t=Math.max(0,Math.round(ms/1000));return _p2(Math.floor(t/60))+':'+_p2(t%60)}
function sumHeadText(p){if(!window.SmartScheduleManager)return'';const t0=sumMonthStart(),L=(appData.chatLog||[]).filter(x=>x.at>=t0),n=L.length,avg=n?L.reduce((a,x)=>a+x.ms,0)/n:0,r=csatCalc(p.csat||{});
 return'MTD AHT '+(n?sumClk(avg):'--:--')+' Minutes | MTD CSAT: '+(r.t?csatFmt(r.pct)+'%':'--%')}
function paintSumHead(ui,p){const c=ui.closest&&ui.closest('.card'),m=c&&c.querySelector('.ch .mtd');if(!m)return;const t=sumHeadText(p);if(m.textContent!==t)m.textContent=t}
function refreshReports(){document.querySelectorAll('.widget-ui').forEach(u=>{if(u._aht)u._aht()})}/* redraws the handling-time part only, so typing in the calculator is never interrupted */
function refreshSummary(){appData.pages.forEach(p=>{if(p.isWidget&&p.widgetType==='csat'){const n=nodes.get(p.id);if(n&&n.parentNode)refreshCard(p.id)}})}
function csatLogAdd(dc,dd){if(!dc&&!dd)return;sumRoll();const L=appData.csatLog||(appData.csatLog=[]);L.push({t:Date.now(),c:dc,d:dd});if(L.length>3000)L.splice(0,L.length-3000);refreshReports()}
function sumRoll(quiet){
 const M=window.SmartScheduleManager;if(!M||!M.dayOf||!appData||!Array.isArray(appData.pages))return;
 const cur=sumMonthKey(),t0=M.todAt(cur+'-01',0);let first=false;
 if(!appData.sumMonth){appData.sumMonth=cur;first=true}/* first run: the counts already in the calculator are treated as this month's */
 const oldL=(appData.chatLog||[]).filter(x=>x.at<t0),oldK=(appData.csatLog||[]).filter(x=>x.t<t0),stale=appData.sumMonth<cur;
 if(!stale&&!oldL.length&&!oldK.length){if(first)persistLocal();return}
 const A=appData.sumArchive=Array.isArray(appData.sumArchive)?appData.sumArchive:[],w=appData.pages.find(p=>p.isWidget&&p.widgetType==='csat'),cs=w&&w.csat?csatCalc(w.csat):null,by={};
 oldL.forEach(x=>{const k=sumMonthKey(x.at);(by[k]=by[k]||[]).push(x)});
 if(stale&&!by[appData.sumMonth])by[appData.sumMonth]=[];
 Object.keys(by).sort().forEach(k=>{if(k>=cur||A.some(a=>a.month===k))return;
  const L=by[k],n=L.length,csat=(k===appData.sumMonth&&cs&&cs.t)?{total:cs.t,good:cs.c,dsat:cs.d,pct:cs.pct}:null;
  if(!n&&!csat)return;
  A.push({id:'m'+k,month:k,at:Date.now(),n,avgMs:n?Math.round(L.reduce((a,x)=>a+x.ms,0)/n):0,csat})});
 A.sort((a,b)=>a.month<b.month?-1:a.month>b.month?1:0);
 if(stale){appData.pages.forEach(p=>{if(p.isWidget&&p.widgetType==='csat'&&p.csat){p.csat.total=0;p.csat.good=0}});appData.sumMonth=cur}
 appData.chatLog=(appData.chatLog||[]).filter(x=>x.at>=t0);appData.csatLog=(appData.csatLog||[]).filter(x=>x.t>=t0);
 persistLocal();if(!quiet)refreshSummary()}
/* edit one finished chat in the Average Handling Time history */
function parseHandle(s){s=String(s||'').trim().replace(/\s+/g,'');if(/^\d+(\.\d+)?$/.test(s))return Math.round(parseFloat(s)*60000);
 const m=/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/.exec(s);if(!m)return null;
 const a=+m[1],b=+m[2],c=m[3]===undefined?null:+m[3];if(b>59||(c!==null&&c>59))return null;
 return c===null?(a*60+b)*1000:((a*60+b)*60+c)*1000}
function openChatLogEdit(id){const x=(appData.chatLog||[]).find(y=>y.id===id);if(!x)return;
 $('cl-id').value=id;$('cl-name').value=x.name||'';$('cl-time').value=window.SmartScheduleManager.clk(x.ms);openModal('chatlog-modal');setTimeout(()=>{const t=$('cl-time');t.focus();t.select()},40)}
function saveChatLog(){const id=$('cl-id').value,x=(appData.chatLog||[]).find(y=>y.id===id);if(!x){closeModal('chatlog-modal');return}
 const ms=parseHandle($('cl-time').value);if(!ms||ms<1000||ms>86400000){showToast('Use a time like 5:30 (minutes:seconds), 1:05:30, or a number of minutes.');return}
 const nm=$('cl-name').value.trim();x.ms=ms;if(nm)x.name=nm.slice(0,60);persistLocal();closeModal('chatlog-modal');refreshReports();showToast('Handling time updated.')}
['cl-time','cl-name'].forEach(i=>$(i).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();saveChatLog()}}));
function openSumArchive(){
 const A=(appData.sumArchive||[]).slice().sort((a,b)=>a.month<b.month?1:-1),
  mn=k=>new Date(k+'-01T12:00:00Z').toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'}),
  rec=t=>new Intl.DateTimeFormat('en-US',{timeZone:ISLAND_UI.tz,dateStyle:'medium',timeStyle:'short'}).format(new Date(t));
 $('sum-arch-body').innerHTML=A.length?A.map(a=>'<div class="sum-ar"><div class="t"><b>'+escAttr(mn(a.month))+'</b><span>Recorded '+escAttr(rec(a.at))+'</span></div>'+
  '<div class="r">AHT '+(a.n?sumClk(a.avgMs):'--:--')+' Minutes \u00b7 '+a.n+' chat'+(a.n===1?'':'s')+'</div>'+
  '<div class="r">'+(a.csat?'CSAT '+csatFmt(a.csat.pct)+'% \u00b7 '+a.csat.good+' CSAT \u00b7 '+a.csat.dsat+' DSAT \u00b7 '+a.csat.total+' surveys':'CSAT --')+'</div></div>').join('')
  :'<p style="margin:0;color:var(--mut);line-height:1.5">Nothing archived yet. When a month ends, its AHT and CSAT are saved here and the board starts again at zero.</p>';
 openModal('sum-arch-modal')}
setInterval(()=>{try{sumRoll()}catch(e){}},60000);setTimeout(()=>{try{sumRoll()}catch(e){}},3000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){try{sumRoll()}catch(e){}}});

function renderWidgetUI(box, p) {
  window.widgetIntervals = window.widgetIntervals || {};
  if (window.widgetIntervals[p.id]) { clearInterval(window.widgetIntervals[p.id]); delete window.widgetIntervals[p.id]; }
  box.innerHTML = '';
  const ui = el('div', 'widget-ui');
  const build = { calc: buildCalcWidget, schedule: buildScheduleWidget, formatter: buildFormatterWidget, scheduleimport: buildScheduleImportWidget, csat: buildCsatWidget, scratchpad: buildScratchWidget, kcalc: buildKCalcWidget, ahtgoal: buildAhtGoalWidget, checklist: buildChecklistWidget }[p.widgetType];
  if (build) build(ui, p); else ui.textContent = 'Unknown widget.';
  box.append(ui);
}
function clearWidgetTimers(){if(window.widgetIntervals){Object.values(window.widgetIntervals).forEach(clearInterval);window.widgetIntervals={}}}

/* device-only UI prefs: hold-to-open menu (default on) and the 3-dots button on pages (default off) */
const UIP=(()=>{const K='ataraxia_ui';let q={};try{q=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){}
 return{hold:()=>q.hold!==false,dots:()=>q.dots===true,set(k,v){q[k]=v;try{localStorage.setItem(K,JSON.stringify(q))}catch(e){}}}})();
/* a page with a checklist: a second card sits behind it. Hover (or click / focus) the tab on its left edge and the page slides aside */
function buildChecklistStack(card,p,L,h,c,o){o=o||{};
  card.classList.add('has-ck');
  const stage=el('div','ck-stage'),front=el('div','ck-front'),back=el('div','ck-back widget-ui'),tab=el('button','ck-tab');
  tab.type='button';tab.setAttribute('aria-expanded','false');
  back.innerHTML='<div class="ck-bh"><b>Checklist</b><span class="ck-bn"></span></div><div class="w-list ck-list"></div><div class="si-bar"><span class="si-foot ck-note"></span><button type="button" class="btn out xs ck-reset" title="Uncheck everything">'+ic('fit')+'<span>Reset</span></button></div>';
  const list=back.querySelector('.ck-list'),bn=back.querySelector('.ck-bn'),note=back.querySelector('.ck-note');
  let tm=0;const store=o.save||persistLocal,again=o.refresh||(()=>refreshCard(p.id)),alive=o.alive||(()=>appData.pages.includes(p));const save=()=>{clearTimeout(tm);tm=setTimeout(store,300)};
  const paint=()=>{const d=L.filter(x=>x.d).length,all=d===L.length;
   tab.classList.toggle('done',all);
   tab.title='Checklist: '+d+' of '+L.length+' done'+(all?'':' (red until all are ticked)');tab.setAttribute('aria-label','Checklist, '+d+' of '+L.length+' done'+(all?', complete':''));
   bn.textContent=d+' of '+L.length+' done';
   note.textContent=(appData.settings&&appData.settings.ckLock)?(all?'Copy unlocked':'Double-click copy is locked'):''};
  const rows=()=>{list.textContent='';
   L.forEach(it=>{const row=el('div','ck-i'+(it.d?' done':'')),cb=document.createElement('input'),tx=document.createElement('span');
    cb.type='checkbox';cb.checked=!!it.d;cb.setAttribute('aria-label',it.t);tx.className='ck-t';tx.textContent=it.t;
    cb.onchange=()=>{it.d=cb.checked;row.classList.toggle('done',it.d);save();paint()};
    tx.onclick=()=>cb.click();row.append(cb,tx);list.append(row)});paint()};
  back.querySelector('.ck-reset').onclick=()=>{
   if(!L.some(x=>x.d)){showToast('Nothing is checked.');return}
   const old=L.map(x=>!!x.d);L.forEach(x=>{x.d=false});store();rows();
   showUndo('Checklist reset',()=>{if(!alive()||pageChecks(p)!==L)return false;L.forEach((x,i)=>{x.d=!!old[i]});store();again()})};
  let pinned=false,leave=0;
  const open=on=>{clearTimeout(leave);card.classList.toggle('ck-open',on);tab.setAttribute('aria-expanded',on?'true':'false');front.inert=on;back.inert=!on};
  back.inert=true;
  tab.addEventListener('mouseenter',()=>{if(!document.body.classList.contains('edit'))open(true)});
  tab.addEventListener('focus',()=>{if(tab.matches(':focus-visible'))open(true)});
  tab.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const o=card.classList.contains('ck-open');if(o&&pinned){pinned=false;open(false)}else{pinned=true;open(true)}});
  card.addEventListener('mouseenter',()=>clearTimeout(leave));
  card.addEventListener('mouseleave',()=>{if(pinned||!card.classList.contains('ck-open'))return;clearTimeout(leave);leave=setTimeout(()=>open(false),180)});
  card.addEventListener('focusout',e=>{if(pinned||!card.classList.contains('ck-open'))return;if(!e.relatedTarget||!card.contains(e.relatedTarget))open(false)});
  card.addEventListener('keydown',e=>{if(e.key==='Escape'&&card.classList.contains('ck-open')){pinned=false;open(false);tab.focus({preventScroll:true})}});
  if(o.minH)card.style.setProperty('--ck-min',o.minH+'px');rows();front.append(h,c);stage.append(back,front);card.append(stage,tab)}
/* a chat's template is a snapshot, so its checklist follows the original template (ticks stay with the chat) */
function chatSyncChecks(p){const src=appData.pages.find(x=>x.id===p.src);if(!src)return;const vi=p.variants&&p.variants.length?(p.activeVariant||0):0,
  sh=src.variants&&src.variants.length?src.variants[vi]:src,mine=p.variants&&p.variants.length?p.variants[vi]:p;if(!sh||!mine)return;
 const old=new Map((Array.isArray(mine.checks)?mine.checks:[]).map(x=>[x.id,!!x.d])),n=cleanChecks(sh.checks,true).map(x=>Object.assign(x,{d:old.get(x.id)||false}));
 if(n.length)mine.checks=n;else delete mine.checks}
/* a double-click copy that the checklist lock turned down: say why and nudge the tab */
function ckBlocked(card,p){const L=pageChecks(p)||[],d=L.filter(x=>x.d).length;showToast('Copy is locked. Finish the checklist first ('+d+' of '+L.length+' done).');
 const t=card.querySelector('.ck-tab');if(t){t.classList.remove('nudge');void t.offsetWidth;t.classList.add('nudge')}}

function buildCard(p){if(p.isWidget&&p.widgetType==='image')return buildImageCard(p);if(p.isWidget&&p.widgetType==='csat')sumRoll(true);const card=el('div','card fi'),h=el('div','ch'),a=el('div','ca');card.dataset.pid=p.id;card.tabIndex=0;card.setAttribute('aria-label',p.title||'Page');
 const gr=el('span','grip',ic('grip'));gr.tabIndex=0;gr.setAttribute('role','button');gr.title='Drag anywhere on the card to move it. Alt + arrows resize.';gr.setAttribute('aria-label','Move page '+p.title);
 gr.addEventListener('keydown',e=>gripKey(e,p.id));

 let titleEl;
 if (p.variants && p.variants.length > 0) {
  const av=Number.isInteger(p.activeVariant)&&p.activeVariant>=0&&p.activeVariant<p.variants.length?p.activeVariant:0;p.activeVariant=av;
  p.title = p.variants[av].title;
  p.content = p.variants[av].content;syncVariantImage(p);
  titleEl = el('div', 'dd ct');
  titleEl.style.display = 'inline-block'; titleEl.style.maxWidth = '100%'; titleEl.style.whiteSpace = 'normal';
  const tb = el('button'); tb.type='button';tb.textContent=p.title;tb.insertAdjacentHTML('beforeend', ' <svg style="width:14px;height:14px;vertical-align:middle;margin-left:4px" viewBox="0 0 24 24"><path d="M7 15l5 5 5-5M7 9l5-5 5 5"/></svg>');
  tb.style.cursor = 'pointer';tb.style.whiteSpace='normal';tb.style.textAlign='left';tb.setAttribute('aria-label','Switch variant'); tb.title = 'Switch variant';
  tb.onclick = (e) => {
   if (p.variants.length === 2) {
    switchPageVariant(p,1-av);
   } else {
    e.stopPropagation();
    const m = $('menu-var-'+p.id);
    m.style.left = Math.max(8, e.clientX - 10) + 'px';
    m.style.top = (e.clientY + 15) + 'px';
    toggleDropdown('var-'+p.id, null);
   }
  };
  titleEl.append(tb);
  if (p.variants.length > 2) {
   const vm = el('div', 'menu'); vm.id = 'menu-var-'+p.id;
   p.variants.forEach((v, i) => {
    const mi = el('button', 'mi'); mi.textContent = v.title;
    if (i === av) mi.style.background = 'var(--pc)';
    mi.onclick = () => { switchPageVariant(p,i); };
    vm.append(mi);
   });
   titleEl.append(vm);
  }
 } else {
  titleEl = el('span', 'ct');
  titleEl.textContent = p.title;
 }

 const dd=el('div','dd'),db=el('button','ib',ic('dots')),m=el('div','menu');m.id='menu-'+p.id;db.title='More';db.onclick=e=>{e.stopPropagation();toggleDropdown(p.id,db)};
 const de=el('button','mi del',ic('trash')+'Delete page');de.onclick=()=>deletePage(p.id);

 if (p.isWidget) {
    if(p.widgetType==='formatter'){const dl=el('button','mi',ic('download')+'Download as HTML');dl.onclick=downloadQuoteFormatter;m.append(dl)}
    if(p.widgetType==='csat'){const dl=el('button','mi',ic('download')+'Download Quote Formatter (HTML)');dl.onclick=downloadToolsBundle;m.append(dl)}
    if(p.widgetType==='checklist'){const ce=el('button','mi',ic('pen')+(ckEditing.has(p.id)?'Done editing checklist':'Edit checklist'));ce.onclick=()=>toggleChecklistEdit(p.id);m.append(ce)}
    m.append(de);
    dd.append(db,m);
    if(UIP.dots())a.append(dd);
    if(p.widgetType==='csat'){const mt=el('span','mtd');mt.textContent=sumHeadText(p);h.append(gr,titleEl,mt,a)}else h.append(gr,titleEl,a);
 } else {
    const cp=el('button','ib',ic('copy'));cp.type='button';cp.style.background='var(--pc)';cp.style.color='var(--on-pc)';cp.title='Copy text';cp.setAttribute('aria-label','Copy page text');cp.onclick=()=>copyPage(p.id);
    const edm=el('button','mi',ic('pen')+'Edit page');edm.onclick=()=>openEditPageModal(p.id);
    const ft=el('button','mi',ic('fit')+'Fit height to text');ft.title='Resize this page so all of its text shows';ft.onclick=()=>fitPageHeight(p.id);
    const cpd=el('button','mi',ic('copy')+'Copy page');cpd.title='Copy this page so you can paste it into another chapter';cpd.onclick=()=>copyPageData(p.id);
    const du=el('button','mi',ic('dup')+'Duplicate page');du.onclick=()=>duplicatePage(p.id);
    m.append(edm,ft,cpd,du,de);
    dd.append(db,m);
    a.append(cp);if(UIP.dots())a.append(dd);{const sk=(p.variants&&p.variants.length?(p.variants[p.activeVariant||0]||{}).key:p.key)||'';if(sk){const kb=el('span','kb');kb.textContent=sk.split('+').join(' + ');kb.title='Press this anywhere to copy this '+(p.variants&&p.variants.length?'variant':'page');a.prepend(kb)}}
    h.append(gr,titleEl,a);
 }

 const c=el('div','cc');
 if (p.isWidget) { renderWidgetUI(c, p); } else { buildSpiel(c, p); window.PageImages?.mount(c,p); }
 if(!p.isWidget){/* double-click: a page with no variables is copied; otherwise it starts a fill-in chain at the first variable (Enter moves on, Enter on the last one copies) */
  const dblOk=e=>e.button===0&&!document.body.classList.contains('edit')&&document.documentElement.classList.contains('unlocked')&&e.target instanceof Element&&!card.classList.contains('ck-open')&&!e.target.closest('button,a,input,textarea,select,img,.menu,.var,.grip,.ck-back,.ck-tab,[contenteditable]:not([contenteditable="false"])'); /* variables (incl. the switching [a|b] ones) are excluded above, so clicking them works as normal */
  card.addEventListener('mousedown',e=>{if(e.detail>1&&dblOk(e))e.preventDefault()});/* stops the word-highlight a double-click normally makes */
  card.addEventListener('dblclick',e=>{if(!dblOk(e))return;e.preventDefault();getSelection()?.removeAllRanges();
   if(ckLocked(p)){ckBlocked(card,p);return}/* Settings > Checklist lock: no double-click copy until the checklist is done */
   const vs=[...card.querySelectorAll('.var[contenteditable]')].filter(x=>!(x.dataset.optdef&&!x.classList.contains('filled')));
   if(vs.length){card._chain=true;vs[0].focus()}else copyPage(p.id)})}
 {const L=p.isWidget?null:pageChecks(p);if(L)buildChecklistStack(card,p,L,h,c);else card.append(h,c)}addHandles(card);return card}

function refreshCard(id){/* redraw one page instead of the whole chapter */
 const p=appData.pages.find(x=>x.id===id),o=nodes.get(id);if(!p||!o||!o.parentNode){renderPages();return}
 const n=buildCard(p);o.replaceWith(n);nodes.set(id,n);if(p.x!==undefined)applyRect(p,n)}
const ZOOM_KEY='ataraxia_workspace_zoom';
let zoomPrefs={};try{const z=JSON.parse(localStorage.getItem(ZOOM_KEY)||'{}');if(z&&typeof z==='object'&&!Array.isArray(z))zoomPrefs=z}catch(e){}
function chapterZoomKey(){return appData.activeChapterId===TOOLS_ID?'tools':'chapter:'+appData.activeChapterId}
function workspaceZoom(){const n=Number(zoomPrefs[chapterZoomKey()]??(appData.activeChapterId===TOOLS_ID||isDoc(appData.activeChapterId)?100:zoomPrefs.workspace));return Number.isFinite(n)&&n>=50&&n<=150?n/100:1}
function syncWorkspaceZoom(){const z=workspaceZoom(),doc=!appData.activeChapterId,input=$('workspace-zoom-range');
 $('workspace-zoom').hidden=doc;input.value=String(Math.round(z*100));input.setAttribute('aria-label',appData.activeChapterId===TOOLS_ID?'Tools zoom':'Workspace zoom');input.setAttribute('aria-valuetext',input.value+'%');
 $('chapter-zoom').hidden=doc;$('chapter-zoom').setAttribute('aria-label','Chapter zoom, '+input.value+'%');$('chapter-zoom-out').disabled=z<=.5;$('chapter-zoom-in').disabled=z>=1.5;
 $('workspace-zoom-reset').textContent=input.value+'%';$('wsc').style.zoom=z;$('wsc').style.setProperty('--workspace-zoom',z);{const c=$('chats'),on=appData.activeChapterId===DOC_CHATS_ID;c.style.zoom=on?z:'';c.style.setProperty('--cz',on?z:1)}}
function setWorkspaceZoom(value){if(!appData.activeChapterId)return;const n=Number(value);if(!Number.isFinite(n))return;if(ps)cancelPs();closeMenus();
 zoomPrefs[chapterZoomKey()]=clamp(Math.round(n/5)*5,50,150);syncWorkspaceZoom();fitAll();
 try{localStorage.setItem(ZOOM_KEY,JSON.stringify(zoomPrefs))}catch(e){showToast('Zoom changed, but device storage is unavailable. It could not be remembered.')}}
function renderPages(){clearWidgetTimers();closeMenus();syncWorkspaceZoom();const ws=$('ws'),wsc=$('wsc'),em=$('ws-empty'),chOn=appData.activeChapterId===DOC_CHATS_ID;$('chats').hidden=!chOn;
 if(chOn){ws.hidden=true;em.hidden=true;wsc.innerHTML='';nodes.clear();renderChats();return}
 wsc.classList.add('nt');wsc.innerHTML='';nodes.clear();
 const ch=curChap();
 if(!ch){ws.hidden=true;em.hidden=false;em.textContent='Select or add a chapter to see its pages.';wsc.classList.remove('nt');return}
 ws.hidden=false;
 const cons=getCons(),ids=new Set(cons.map(c=>c.id)),all=appData.pages.filter(p=>p.chapterId===ch.id);
 all.forEach(p=>{if(p.containerId&&!ids.has(p.containerId)){p.containerId='';p.x=p.y=undefined}});
 cons.forEach(c=>wsc.append(buildBox(c,all.filter(p=>p.containerId===c.id))));
 all.filter(p=>!p.containerId).forEach(p=>{const n=buildCard(p);nodes.set(p.id,n);wsc.append(n)});
 layoutDirty=false;ensureLayout();applyAll();fitAll();
 em.hidden=!!(all.length||cons.length);em.textContent=ch.id===TOOLS_ID?'No widgets yet. Use + Add to add one.':'No pages yet. Use + Add to create one, or Paste page above. Right-click for quick actions.';
 void wsc.offsetWidth;wsc.classList.remove('nt');
 if(layoutDirty)persistLocal();if(window.SmartScheduleManager)SmartScheduleManager.refreshDots()}
function closeMenus(){document.querySelectorAll('.menu.show').forEach(m=>{m.classList.remove('show');if(m._trigger)m._trigger.setAttribute('aria-expanded','false')})}
function placeMenu(m,x,y){/* x,y are SCREEN pixels. Menus are position:fixed, but inside a zoomed or transformed parent (workspace zoom, Documentation chats) left/top are not screen pixels, so measure where 0,0 and 100,100 really land and convert */
 const an=m.style.animation;m.style.animation='none';m.style.left='0px';m.style.top='0px';const a=m.getBoundingClientRect();m.style.left='100px';m.style.top='100px';const b=m.getBoundingClientRect();
 const sx=(b.left-a.left)/100||1,sy=(b.top-a.top)/100||1,tx=clamp(x,8,Math.max(8,innerWidth-a.width-8)),ty=clamp(y,8,Math.max(8,innerHeight-a.height-8));
 m.style.left=(tx-a.left)/sx+'px';m.style.top=(ty-a.top)/sy+'px';m.style.animation=an}
function toggleDropdown(id,btn){const t=$('menu-'+id);if(!t)return;const open=!t.classList.contains('show');closeMenus();
 t.classList.toggle('show',open);
 t.setAttribute('role','menu');t.querySelectorAll('.mi').forEach(b=>b.setAttribute('role','menuitem'));
 if(btn){t._trigger=btn;btn.setAttribute('aria-haspopup','menu');btn.setAttribute('aria-expanded',String(open))}
 if(open&&btn){const r=btn.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight;/* menus are fixed-position so scrolling containers never clip them */
  const l=Math.min(Math.max(8,r.right-w),innerWidth-w-8);let tp=r.bottom+6;if(tp+h>innerHeight-8)tp=Math.max(8,r.top-h-6);
  placeMenu(t,l,tp)}else if(open){placeMenu(t,parseFloat(t.style.left)||8,parseFloat(t.style.top)||8)}}
document.addEventListener('click',closeMenus);
addEventListener('scroll',e=>{if(!e.target.closest?.('.menu'))closeMenus()},true);
addEventListener('resize',()=>{closeMenus();if(!$('ws').hidden)fitAll()});
$('books').addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();e.currentTarget.scrollLeft+=e.deltaY}},{passive:false});
/* modals */
function autosize(t){/* collapsing the box to measure it used to clamp the modal's scroll and snap the view; remember every scroll position and put it back, so the browser only scrolls when the caret is really out of view */
 const keep=[];for(let n=t.parentElement;n;n=n.parentElement)if(n.scrollTop)keep.push([n,n.scrollTop]);
 t.style.height='auto';t.style.height=t.scrollHeight+'px';
 for(const [n,y] of keep)if(n.scrollTop!==y)n.scrollTop=y}
const _modalReturn=new Map();
const _modalFocusables=root=>[...root.querySelectorAll('button:not([disabled]):not([hidden]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),a[href],summary,[tabindex]:not([tabindex="-1"])')].filter(n=>n.offsetParent!==null);
function openModal(id){const ov=$(id);if(!ov)return;if(!ov.classList.contains('open'))_modalReturn.set(id,document.activeElement);ov.classList.add('open');document.querySelectorAll('#'+id+' textarea').forEach(autosize);const f=ov.querySelector('input[type=text]');if(f&&!f.value)setTimeout(()=>f.focus(),30);else{const list=_modalFocusables(ov);if(list.length)setTimeout(()=>list[0].focus(),30)}}
function closeModal(id){const ov=$(id);if(!ov)return;ov.classList.remove('open');const prev=_modalReturn.get(id);_modalReturn.delete(id);if(prev&&prev.isConnected&&typeof prev.focus==='function'){try{prev.focus({preventScroll:true})}catch(_){}}window.dispatchEvent(new CustomEvent('modal-closed',{detail:{id}}))}
/* in-app confirmation: the browser's own confirm() can be blocked (embedded pages, "stop this page making dialogs"), which made Delete do nothing */
function askConfirm(msg,yes,title){return new Promise(res=>{const m=$('confirm-modal'),y=$('confirm-yes'),n=$('confirm-no'),prev=document.activeElement;
 $('confirm-msg').textContent=msg;$('confirm-title').textContent=title||'Please confirm';y.textContent=yes||'Delete';
 const done=v=>{m.classList.remove('open');y.onclick=n.onclick=null;m.removeEventListener('mousedown',bg);document.removeEventListener('keydown',kd,true);if(prev&&prev.isConnected&&typeof prev.focus==='function'){try{prev.focus({preventScroll:true})}catch(_){}}res(v)};
 const bg=e=>{if(e.target===m)done(false)};
 const kd=e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();done(false)}else if(e.key==='Enter'){e.stopPropagation();e.preventDefault();done(document.activeElement!==n)}else if(e.key==='Tab'){const list=_modalFocusables(m);if(!list.length)return;const f=list[0],l=list[list.length-1];if(e.shiftKey&&document.activeElement===f){e.preventDefault();l.focus()}else if(!e.shiftKey&&document.activeElement===l){e.preventDefault();f.focus()}}};
 y.onclick=()=>done(true);n.onclick=()=>done(false);m.addEventListener('mousedown',bg);document.addEventListener('keydown',kd,true);
 m.classList.add('open');setTimeout(()=>y.focus(),30)})}
document.querySelectorAll('textarea').forEach(t=>t.addEventListener('input',()=>autosize(t)));
document.querySelectorAll('.ov').forEach(o=>o.addEventListener('mousedown',e=>{if(e.target===o)closeModal(o.id)}));
document.addEventListener('keydown',e=>{
 if(e.key==='Tab'){
  const open=[...document.querySelectorAll('.ov.open')].filter(o=>o.id!=='confirm-modal');
  const top=open[open.length-1];
  if(top){const list=_modalFocusables(top);if(list.length){const f=list[0],l=list[list.length-1];if(e.shiftKey&&(document.activeElement===f||!top.contains(document.activeElement))){e.preventDefault();l.focus()}else if(!e.shiftKey&&(document.activeElement===l||!top.contains(document.activeElement))){e.preventDefault();f.focus()}}}
  return;
 }
 if(e.key==='Escape'){if(ps){cancelPs();return}closeMenus();const open=[...document.querySelectorAll('.ov.open')];const top=open[open.length-1];if(top)closeModal(top.id)}
});
/* books */
function openAddBookModal(){$('book-modal-title').textContent='Add Book';$('book-id-input').value='';$('book-title-input').value='';$('book-del').style.display='none';syncBookModal();openModal('book-modal')}
function openEditBookModal(id){const b=appData.books.find(x=>x.id===id);if(!b)return;$('book-modal-title').textContent='Edit Book';$('book-id-input').value=b.id;$('book-title-input').value=b.name;$('book-del').style.display=appData.books.length>1?'':'none';syncBookModal();openModal('book-modal')}
function saveBook(){const id=$('book-id-input').value,t=$('book-title-input').value.trim();if(!t)return;
 if(id){appData.books.find(b=>b.id===id).name=t}else{captureView(appData.activeBookId);const b={id:'b_'+Date.now(),name:t};appData.books.push(b);appData.activeBookId=b.id;appData.activeChapterId=''}
 persistLocal();closeModal('book-modal');renderAll();$('books').scrollLeft=1e6*(id?0:1)}
async function deleteBook(){const id=$('book-id-input').value;if(appData.books.length<2||!appData.books.some(b=>b.id===id))return;if(!await askConfirm('Delete this book with all its chapters and pages?','Delete book'))return;
 const ch=appData.chapters.filter(c=>c.bookId===id).map(c=>c.id);appData.pages=appData.pages.filter(p=>!ch.includes(p.chapterId));appData.containers=appData.containers.filter(c=>!ch.includes(c.chapterId));appData.chapters=appData.chapters.filter(c=>c.bookId!==id);appData.books=appData.books.filter(b=>b.id!==id);
 delete viewMem[id];saveViewMem();if(id===appData.activeBookId){appData.activeBookId='';selectBook(appData.books[0].id)}else renderAll();persistLocal();closeModal('book-modal');showToast('Book deleted.')}

/* ---- books: move, download as .txt, import from .txt ---- */
function bookIdx(id){return appData.books.findIndex(b=>b.id===id)}
function syncBookModal(){const id=$('book-id-input').value,i=bookIdx(id),n=appData.books.length;
 $('book-move-row').style.display=id?'':'none';$('book-dl').style.display=id?'':'none';
 $('book-left').disabled=i<=0;$('book-right').disabled=i<0||i>=n-1}
function moveBookTo(id,to){const i=bookIdx(id);if(i<0)return false;to=clamp(to,0,appData.books.length-1);if(to===i)return false;
 const b=appData.books.splice(i,1)[0];appData.books.splice(to,0,b);persistLocal();renderBooks();return true}
function moveBook(dir){const id=$('book-id-input').value;if(moveBookTo(id,bookIdx(id)+dir))showToast('Book moved.');syncBookModal()}
function safeName(n){return String(n||'').replace(/[\\/:*?"<>|]/g,'').replace(/\s+/g,' ').trim().replace(/[. ]+$/,'')||'book'}
function bookClip(id){const b=appData.books.find(x=>x.id===id);if(!b)return null;
 return {app:CLIP_TAG,type:'book',ver:1,name:b.name,exported:new Date().toISOString(),chapters:appData.chapters.filter(c=>c.bookId===id).map(c=>chapterClip(c.id))}}
function downloadBook(id){const o=bookClip(id);if(!o)return;
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(o,null,2)],{type:'text/plain;charset=utf-8'}));
 a.href=u;a.download=safeName(o.name)+'_book.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
 showToast('Book downloaded.')}
function importBookFile(ev){const f=ev.target.files[0];ev.target.value='';if(!f)return;const r=new FileReader();
 r.onerror=()=>showToast('Could not read that file.');
 r.onload=()=>{let o=null;try{o=JSON.parse(r.result)}catch(e){}
  if(!o||o.app!==CLIP_TAG||o.type!=='book'||!Array.isArray(o.chapters)||!o.chapters.every(validChapterClip)){showToast(o&&(o.appData||o.books)?'That is a full backup. Use Settings > Data & files > Import Data.':'That file is not a downloaded book.');return}
  const old=appData.activeBookId;if(appData.books.some(b=>b.id===old))captureView(old);
  let name=String(o.name||'Imported book').trim()||'Imported book';if(appData.books.some(b=>b.name===name))name+=' (Imported)';
  const bid='b_'+rid();appData.books.push({id:bid,name});
  const chs=(Array.isArray(o.chapters)?o.chapters:[]).filter(c=>c&&typeof c==='object'),ids=chs.map(c=>addChapterFromClip(c,bid));
  appData.activeBookId=bid;appData.activeChapterId=ids[0]||'';
  persistLocal();closeModal('book-modal');renderAll();$('books').scrollLeft=1e6;
  showToast('Imported "'+name+'" ('+chs.length+(chs.length===1?' chapter)':' chapters)'))};
 r.readAsText(f)}
/* chapters */
function openAddChapterModal(){$('chapter-modal-title').textContent='Add Chapter';['id','name','desc','link'].forEach(k=>$('chapter-'+k+'-input').value='');openModal('chapter-modal')}
function openEditChapterModal(id){const c=typeof id==='string'?appData.chapters.find(c=>c.id===id):curChap();if(!c||isDoc(c.id)||c.id===TOOLS_ID)return;$('chapter-modal-title').textContent='Edit Chapter';$('chapter-id-input').value=c.id;$('chapter-name-input').value=c.name;$('chapter-desc-input').value=c.description||'';$('chapter-link-input').value=c.referenceLink||'';openModal('chapter-modal')}
function saveChapter(){const id=$('chapter-id-input').value,name=$('chapter-name-input').value.trim(),d=$('chapter-desc-input').value.trim(),l=$('chapter-link-input').value.trim();if(!name)return;
 if(id){Object.assign(appData.chapters.find(c=>c.id===id),{name,description:d,referenceLink:l})}else{const c={id:'c_'+Date.now(),bookId:appData.activeBookId,name,description:d,referenceLink:l};appData.chapters.push(c);appData.activeChapterId=c.id}
 persistLocal();closeModal('chapter-modal');renderAll()}
function duplicateChapter(id){const s=appData.chapters.find(c=>c.id===id);if(!s)return;const nid='c_'+Date.now();
 appData.chapters.push({id:nid,bookId:s.bookId,folderId:s.folderId||'',name:s.name+' (Copy)',description:s.description,referenceLink:s.referenceLink});
 const map={};appData.containers.filter(c=>c.chapterId===id).forEach(c=>{const k='k_'+rid();map[c.id]=k;appData.containers.push(Object.assign({},c,{id:k,chapterId:nid}))});
 appData.pages.filter(p=>p.chapterId===id).forEach(p=>appData.pages.push(Object.assign({id:'p_'+rid(),chapterId:nid,containerId:map[p.containerId]||'',title:p.title,content:p.content,variants:p.variants?stripKeys(JSON.parse(JSON.stringify(p.variants))):null,activeVariant:p.activeVariant||0,x:p.x,y:p.y,w:p.w,h:p.h},widgetProps(p),pageImageProps(p),ckProps(p))));
 appData.activeBookId=s.bookId;appData.activeChapterId=nid;persistLocal();renderAll();showToast('Chapter duplicated.')}
async function deleteChapter(id){if(!await askConfirm('Delete this chapter and its pages?','Delete chapter'))return;
 appData.chapters=appData.chapters.filter(c=>c.id!==id);appData.pages=appData.pages.filter(p=>p.chapterId!==id);appData.containers=appData.containers.filter(c=>c.chapterId!==id);
 if(appData.activeChapterId===id){const r=appData.chapters.filter(c=>c.bookId===appData.activeBookId);appData.activeChapterId=r.length?r[0].id:''}persistLocal();renderAll();showToast('Chapter deleted.')}
/* pages */
let activeEditor = null;
document.addEventListener('focusin', e => {
 if(e.target.tagName === 'TEXTAREA' || e.target.type === 'text') activeEditor = e.target;
});

/* a image was deleted: every page, variant (saved or open in the editor) and chat copy that pointed at it lets go of it, so no dead "Load image" box is left behind */
window.addEventListener('page-image-deleted',e=>{const key=e.detail&&e.detail.key;if(!key)return;
 const hit=o=>!!(o&&o.image&&o.image.key===key),strip=pg=>{let ch=false;if(hit(pg)){delete pg.image;ch=true}
  if(Array.isArray(pg.variants))pg.variants.forEach(v=>{if(hit(v)){v.image=null;ch=true}});return ch};
 vs.forEach(v=>{if(hit(v))v.image=null});
 let any=false;appData.pages.forEach(pg=>{if(strip(pg))any=true});
 if(typeof chats!=='undefined'&&Array.isArray(chats)){let c2=false;chats.forEach(c=>(c.pages||[]).forEach(pg=>{if(strip(pg))c2=true}));if(c2&&typeof chatSave==='function'){try{chatSave()}catch(_){}}}
 if(any){persistLocal();renderPages()}});
/* ---- page editor: one editor, one tab per variant. Each tab owns its title, text and image. ---- */
let vs=[],vcur=0;
const blankVariant=()=>({title:'',content:'',image:null,key:'',checks:[]});
let editChecks=[];/* checklist items of the variant open in the editor */
function vsCapture(){if(!vs[vcur])return;commitPendingCheck();vs[vcur]={title:$('page-title-input').value,content:$('page-content-input').value,image:window.PageImages?.value()||null,key:editKey,checks:editChecks}}
function vsLoad(i){vcur=i;const v=vs[i]||blankVariant();$('page-title-input').value=v.title;$('page-content-input').value=v.content;window.PageImages?.edit({image:v.image});autosize($('page-content-input'));editKey=v.key||'';paintKey();{const sm=document.querySelector('#page-key-sec .pi-title small');if(sm)sm.textContent=vs.length>1?'variant '+(i+1):'optional'}
 editChecks=(v.checks||[]).map(x=>({id:x.id,t:x.t,d:!!x.d}));$('page-ck-input').value='';paintChecksEd();{const sm=document.querySelector('#page-ck-sec .pi-title small');if(sm)sm.textContent=vs.length>1?'variant '+(i+1):'optional'}renderVTabs()}
function renderVTabs(){const box=$('vt-scroll');box.replaceChildren();
 vs.forEach((_,i)=>{const b=el('button',i===vcur?'on':'');b.type='button';b.textContent=String(i+1);b.setAttribute('role','tab');b.setAttribute('aria-selected',i===vcur?'true':'false');b.title='Variant '+(i+1);b.onclick=()=>switchEditVariant(i);box.append(b)});
 const add=el('button','vt-add');add.type='button';add.textContent='+';add.title='Add a variant';add.setAttribute('aria-label','Add a variant');add.onclick=addEditVariant;box.append(add);
 const d=$('vt-del');d.innerHTML=ic('trash');d.hidden=vs.length<2;d.title='Delete variant '+(vcur+1);
 const on=box.querySelector('.on');if(on){const l=on.offsetLeft-box.offsetLeft,r=l+on.offsetWidth;if(l<box.scrollLeft)box.scrollLeft=l-4;else if(r>box.scrollLeft+box.clientWidth)box.scrollLeft=r-box.clientWidth+4}}
function switchEditVariant(i){if(i===vcur||!vs[i])return;if(window.PageImages?.uploading){showToast('Wait for the image upload to finish.');return}
 vsCapture();vsLoad(i);const mb=$('page-modal').querySelector('.mb');if(mb)mb.scrollTop=0}

/* ---- page editor: checklist block (one list per variant, kept in vs[i].checks) ---- */
function commitPendingCheck(){const inp=$('page-ck-input');if(!inp)return;const t=inp.value.trim();if(!t||editChecks.length>=100)return;editChecks.push({id:'k'+rid(),t:t.slice(0,300),d:false});inp.value=''}
function addEditCheck(){const inp=$('page-ck-input'),t=inp.value.trim();if(!t)return;if(editChecks.length>=100){showToast('A checklist can hold up to 100 items.');return}
 editChecks.push({id:'k'+rid(),t:t.slice(0,300),d:false});inp.value='';paintChecksEd();inp.focus()}
function clearEditChecks(){editChecks=[];paintChecksEd();$('page-ck-input').focus()}
function paintChecksEd(){const box=$('page-ck-list');box.replaceChildren();
 editChecks.forEach((it,i)=>{const row=el('div','ck-ed-row'),inp=document.createElement('input');inp.type='text';inp.value=it.t;inp.maxLength=300;inp.autocomplete='off';inp.setAttribute('aria-label','Checklist item '+(i+1));
  inp.oninput=()=>{it.t=inp.value};
  inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();$('page-ck-input').focus()}};
  const mv=(label,txt,to)=>{const b=el('button','ib sm');b.type='button';b.textContent=txt;b.title=label;b.setAttribute('aria-label',label+' (item '+(i+1)+')');b.disabled=to<0||to>=editChecks.length;
   b.onclick=()=>{const t=editChecks[i];editChecks[i]=editChecks[to];editChecks[to]=t;paintChecksEd()};return b};
  const del=el('button','ib sm',ic('trash'));del.type='button';del.title='Delete item';del.setAttribute('aria-label','Delete checklist item '+(i+1));
  del.onclick=()=>{editChecks.splice(i,1);paintChecksEd()};
  row.append(inp,mv('Move up','\u2191',i-1),mv('Move down','\u2193',i+1),del);box.append(row)});
 $('page-ck-clear').hidden=!editChecks.length}
function addEditVariant(){if(window.PageImages?.uploading){showToast('Wait for the image upload to finish.');return}
 vsCapture();vs.push(blankVariant());vsLoad(vs.length-1);const mb=$('page-modal').querySelector('.mb');if(mb)mb.scrollTop=0;
 const box=$('vt-scroll');box.scrollLeft=box.scrollWidth;$('page-title-input').focus()}
async function removeEditVariant(){if(vs.length<2)return;if(window.PageImages?.uploading){showToast('Wait for the image upload to finish.');return}
 if(!await askConfirm('Delete variant '+(vcur+1)+'? Its text and image are removed when you save the page.',null,'Delete variant'))return;
 vsCapture();vs.splice(vcur,1);vsLoad(Math.min(vcur,vs.length-1))}

function openAddPageModal(z){if(!appData.activeChapterId){showToast('Select a chapter first.');return}editKey='';paintKey();
 $('page-modal-title').textContent='Add Page';window.PageImages?.refreshUsage();$('page-id-input').value='';$('page-container-input').value=typeof z==='string'?z:'';
 vs=[blankVariant()];vsLoad(0);
 openModal('page-modal')}

function openEditPageModal(id){const p=appData.pages.find(x=>x.id===id);if(!p)return;editKey=p.key||'';paintKey();
 $('page-modal-title').textContent='Edit Page';window.PageImages?.refreshUsage();$('page-id-input').value=p.id;$('page-container-input').value=p.containerId||'';
 if(p.variants&&p.variants.length>0){syncVariantImage(p);vs=p.variants.map(v=>({title:v.title,content:v.content,image:pageImageProps(v).image||null,key:v.key||'',checks:cleanChecks(v.checks)}))}
 else vs=[{title:p.title,content:p.content,image:pageImageProps(p).image||null,key:p.key||'',checks:cleanChecks(p.checks)}];
 vsLoad(0);
 openModal('page-modal')}

function savePage(){if(window.PageImages?.uploading){showToast('Wait for the image upload to finish.');return}
 vsCapture();const id=$('page-id-input').value;
 let list=vs.map(v=>({title:v.title.trim(),content:v.content,image:pageImageProps(v).image||null,key:v.key||'',checks:cleanChecks(v.checks)}));
 if(list.length>1){list=list.filter(v=>v.title||v.content.trim()||v.image);list.forEach((v,i)=>{if(!v.title)v.title='Variant '+(i+1)})}
 if(!list.length||(list.length===1&&!list[0].title)){showToast('Add a title first.');return}
 const variants=list.length>1?list.map(v=>Object.assign({title:v.title,content:v.content,image:v.image},v.key?{key:v.key}:{},v.checks.length?{checks:v.checks}:{})):null;
 const pgChecks=variants?[]:list[0].checks;/* one variant: the checklist sits on the page. Several: every variant has its own */
 const pageKey=variants?'':(list[0].key||'');/* one variant: the key sits on the page. Several: every variant has its own */
 let activeVariant=0,title=list[0].title,content=list[0].content,image=list[0].image;

 let nid='',clash=null;
 {const cid=id?(appData.pages.find(p=>p.id===id)||{}).chapterId:appData.activeChapterId,bk=(appData.chapters.find(c=>c.id===cid)||{}).bookId,mine=list.map(v=>v.key).filter(Boolean),
   keysOf=p=>p.variants&&p.variants.length?p.variants.map(v=>v&&v.key).filter(Boolean):(p.key?[p.key]:[]);
  if(mine.length)clash=appData.pages.find(p=>p.id!==id&&!p.isWidget&&(appData.chapters.find(c=>c.id===p.chapterId)||{}).bookId===bk&&keysOf(p).some(k=>mine.some(m=>canon(m)===canon(k))))||null}
 if(id){
  const pg=appData.pages.find(p=>p.id===id);
  if(variants){activeVariant=pg.activeVariant||0;if(activeVariant>=variants.length)activeVariant=0;title=variants[activeVariant].title;content=variants[activeVariant].content;image=variants[activeVariant].image}
  if(pg.content!==content||pg.variants||variants){delete varVals[id];delete variantVals[id]}
  Object.assign(pg,{title,content,variants,activeVariant,image});if(pageKey)pg.key=pageKey;else delete pg.key;if(pgChecks.length)pg.checks=pgChecks;else delete pg.checks;
 } else {
  nid='p_'+Date.now();
  appData.pages.push(Object.assign({id:nid,chapterId:appData.activeChapterId,containerId:$('page-container-input').value||'',title,content,variants,activeVariant:0,image},pageKey?{key:pageKey}:{},pgChecks.length?{checks:pgChecks}:{}));
 }
 persistLocal();closeModal('page-modal');renderHero();renderPages();if(nid)revealNode(nid);
 if(clash)showToast('Saved. "'+clash.title+'" in this book uses the same keybind, so the one in the open chapter wins.')}
function duplicatePage(id){const p=appData.pages.find(x=>x.id===id);if(!p)return;const nid='p_'+Date.now();
 appData.pages.push(Object.assign({id:nid,chapterId:p.chapterId,containerId:p.containerId||'',title:p.title+' (Copy)',content:p.content,variants:p.variants?stripKeys(JSON.parse(JSON.stringify(p.variants))):null,activeVariant:p.activeVariant||0,w:p.w,h:p.h},widgetProps(p),pageImageProps(p),ckProps(p)));
 persistLocal();renderHero();renderPages();revealNode(nid);showToast('Page duplicated.')}
function deletePage(id){const i=appData.pages.findIndex(p=>p.id===id);if(i<0)return;const p=appData.pages[i],vals=varVals[id],variants=variantVals[id];delete varVals[id];delete variantVals[id];appData.pages.splice(i,1);persistLocal();renderHero();renderPages();
 showUndo('Page deleted',()=>{if(!appData.chapters.some(c=>c.id===p.chapterId)&&!isDoc(p.chapterId)&&p.chapterId!==TOOLS_ID){showToast('The chapter no longer exists.');return false}
 if(!appData.pages.some(x=>x.id===id)){if(p.containerId&&!appData.containers.some(c=>c.id===p.containerId))p.containerId='';appData.pages.splice(Math.min(i,appData.pages.length),0,p);if(vals)varVals[id]=vals;if(variants)variantVals[id]=variants;persistLocal();renderHero();renderPages()}})}
/* ---------- freeform layout: pages and boards share one fine grid ---------- */
let layoutDirty=false,ps=null,editMode=false;/* ps = active drag / resize */
const nodes=new Map();/* page / board id -> element */
const reduceMotion=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const num=v=>(v===undefined||v===null||v===''||!isFinite(+v))?undefined:Math.round(+v);
/* ---------- snapping ----------
   SNAP_GAP = the fixed space (grid units) kept between a page and its board edge, and between neighbouring pages / boards.
   SNAP_T   = how close (grid units) a dragged item must get to a snap spot before it is pulled onto it. Kept small on purpose. */
const SNAP_GAP=2,SNAP_T=2;
function snapOn(){return !!(appData&&appData.settings)&&appData.settings.snap!==false}
function syncSnap(){const b=$('snap-toggle');if(!b)return;const on=snapOn();b.classList.toggle('on',on);b.setAttribute('aria-checked',on?'true':'false')}
function toggleSnap(){appData.settings.snap=!snapOn();persistLocal();syncSnap();showToast(snapOn()?'Snapping on.':'Snapping off.')}
const homeCmp=(a,b)=>homeRank(b)-homeRank(a)||a.y-b.y||a.x-b.x;
/* smallest board (grid units) that holds every page inside it with the fixed gap around them */
function boardFit(c){const n=nodes.get(c.id);if(!n)return null;let bw=0,bh=0,any=false;
 areaItems(c.id).forEach(d=>{if(d.x===undefined||d.y===undefined)return;any=true;bw=Math.max(bw,d.x+d.w);bh=Math.max(bh,d.y+d.h)});
 if(!any)return null;const bar=n.querySelector('.cbar'),barPx=bar?bar.offsetHeight:40;
 return{w:Math.ceil((4+(bw+SNAP_GAP)*GRID)/GRID),h:Math.ceil((barPx+4+(bh+SNAP_GAP)*GRID)/GRID)}}
/* A collapsed board owns only its header's layout space. Keep its expanded height separately. */
function compactBelow(board){
 const items=areaItems('').filter(d=>d.x!==undefined&&d.y!==undefined).sort((a,b)=>a.y-b.y||a.x-b.x),placed=[],affected=new Set([board]);
 const overlapsX=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x,gap=snapOn()?SNAP_GAP:0;
 for(const d of items){
  if(d!==board&&d.y>=board.y&&placed.some(p=>affected.has(p)&&overlapsX(p,d))){
   const floor=placed.filter(p=>overlapsX(p,d)).reduce((y,p)=>Math.max(y,p.y+p.h+gap),PAD);
   if(floor<d.y){d.y=floor;layoutDirty=true;affected.add(d)}
  }
  placed.push(d);
 }
}
function collapseBoard(c,on){
 if(on){if(!c.collapsed||!(c.expandedHeight>0))c.expandedHeight=c.h;c.collapsed=true;c.h=COLL_BOARD_PX/GRID;compactBelow(c)}
 else{c.collapsed=false;c.h=c.expandedHeight||c.h;delete c.expandedHeight;settle(areaItems(''),c)}
 if(homeMap)areaItems('').forEach(d=>{const old=homeMap.get(d.id);homeMap.set(d.id,{x:d.x,y:d.y,t:old?.t||0})});
 layoutDirty=true;
}
function growBoard(c){if(c.collapsed)return false;const f=boardFit(c);if(!f)return false;let ch=false;
 if(f.w>c.w){c.w=Math.min(f.w,1000);ch=true}if(f.h>c.h){c.h=Math.min(f.h,1000);ch=true}if(ch)layoutDirty=true;return ch}
/* after a page lands in / grows inside a board: grow the board to fit, and nudge whatever the bigger board now overlaps */
function autoFit(key,soft){if(!snapOn()||!key)return;const c=appData.containers.find(x=>x.id===key);if(!c||!growBoard(c))return;
 const it=areaItems('');settle(it,c,soft?it.filter(i=>!isPage(i)&&i!==c):null,homeMap?homeCmp:null)}
/* pulls the dragged rect r onto a nearby spot: the fixed gap beside / below a neighbour, a shared edge, or the board's inner gap.
   Only fires when it is already very close, so it never grabs a page the user is just passing by. Returns what it snapped to (for the preview). */
function snapRect(d,key,r,cols,lo){const T=SNAP_T,G=SNAP_GAP,near=G+T;let bx=null,by=null;
 const consider=(ax,t,ref,kind)=>{const dist=Math.abs((ax==='x'?r.x:r.y)-t);if(dist>T)return;
  const cur=ax==='x'?bx:by;if(cur&&(dist>cur.dist||(dist===cur.dist&&!(kind==='gap'&&cur.kind!=='gap'))))return;
  const o={t,dist,kind,ref};if(ax==='x')bx=o;else by=o};
 if(lo){consider('x',lo,null,'edge');consider('x',cols-lo-r.w,null,'edge');consider('y',lo,null,'edge')}
 else{consider('x',PAD,null,'edge');consider('y',PAD,null,'edge')}
 areaItems(key).forEach(n=>{if(n===d||n.x===undefined||n.y===undefined)return;
  const h=homeMap&&homeMap.get(n.id),nx=h?h.x:n.x,ny=h?h.y:n.y,nr=nx+n.w,nb=ny+n.h,ref={x:nx,y:ny,w:n.w,h:n.h};
  const gx=Math.max(nx-(r.x+r.w),r.x-nr),gy=Math.max(ny-(r.y+r.h),r.y-nb);/* space between the two boxes on each axis (<=0 = they overlap on that axis) */
  if(gy<=near){consider('x',nr+G,ref,'gap');consider('x',nx-G-r.w,ref,'gap');consider('x',nx,ref,'align');consider('x',nr-r.w,ref,'align')}
  if(gx<=near){consider('y',nb+G,ref,'gap');consider('y',ny-G-r.h,ref,'gap');consider('y',ny,ref,'align');consider('y',nb-r.h,ref,'align')}});
 if(bx)r.x=bx.t;if(by)r.y=by.t;
 r.x=clamp(r.x,lo||0,Math.max(lo||0,cols-r.w-lo));r.y=Math.max(lo||0,r.y);
 return{x:bx,y:by}}
function drawGuides(cv,sn,r){if(!sn)return;
 const box=(l,t,w,h,cls)=>{const g=el('div','sguide '+cls);g.style.left=l+'px';g.style.top=t+'px';g.style.width=Math.max(2,w)+'px';g.style.height=Math.max(2,h)+'px';cv.append(g)};
 ['x','y'].forEach(ax=>{const s=sn[ax];if(!s||!s.ref)return;const n=s.ref,X=ax==='x';
  const a0=X?r.x:r.y,a1=a0+(X?r.w:r.h),n0=X?n.x:n.y,n1=n0+(X?n.w:n.h),o0=X?r.y:r.x,o1=o0+(X?r.h:r.w),m0=X?n.y:n.x,m1=m0+(X?n.h:n.w);
  if(s.kind==='gap'){const g0=a0>=n1?n1:a1,g1=a0>=n1?a0:n0,p0=Math.max(o0,m0),p1=Math.min(o1,m1);if(p1<=p0)return;
   if(X)box(g0*GRID,p0*GRID,(g1-g0)*GRID,(p1-p0)*GRID,'gap');else box(p0*GRID,g0*GRID,(p1-p0)*GRID,(g1-g0)*GRID,'gap')}
  else{const e=(s.t===n0?n0:n1)*GRID,p0=Math.min(o0,m0)*GRID,p1=Math.max(o1,m1)*GRID;
   if(X)box(e-1,p0,2,p1-p0,'line');else box(p0,e-1,p1-p0,2,'line')}})}
const hits=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const isPage=d=>'title' in d;
const keyOf=d=>d.containerId||'';/* '' = the chapter workspace, otherwise a board id */
const minsOf=d=>isPage(d)?[MIN_PW,MIN_PH]:[MIN_BW,MIN_BH];
function findItem(id){return appData.pages.find(p=>p.id===id)||appData.containers.find(c=>c.id===id)}
function areaItems(key){const cid=appData.activeChapterId;
 if(key)return appData.pages.filter(p=>p.chapterId===cid&&p.containerId===key);
 return appData.pages.filter(p=>p.chapterId===cid&&!p.containerId).concat(getCons())}
function boardCols(c){return Math.max(8,Math.floor((c.w*GRID-4)/GRID))}
function areaCols(key,ex){let m=0;areaItems(key).forEach(i=>{if(i!==ex&&i.x!==undefined)m=Math.max(m,i.x+i.w)});
 let vw=0;if(key){const n=nodes.get(key),b=n&&n.querySelector('.cin');vw=b?b.clientWidth:0}else vw=$('ws').clientWidth/workspaceZoom();
 return Math.max(Math.floor(vw/GRID),m,1)}
/* nothing may overlap: whatever collides with the fixed item (or an item already settled) is pushed down */
function settle(items,fixed,frozen,cmp){const fz=frozen||[];
 const rest=items.filter(i=>i!==fixed&&!fz.includes(i)&&i.x!==undefined&&i.y!==undefined).sort(cmp||((a,b)=>a.y-b.y||a.x-b.x)),placed=(fixed?[fixed]:[]).concat(fz);
 for(const o of rest){let n=0,hit;
  while(n++<999&&(hit=placed.find(p=>hits(p,o)))){o.y=hit.y+hit.h+(snapOn()?SNAP_GAP:0);layoutDirty=true}
  placed.push(o)}}
/* soft = boards hold still (a page being dragged over them only moves them when dropped) */
function placeItem(d,r,key,soft){d.x=r.x;d.y=r.y;d.w=r.w;d.h=r.h;
 if(homeMap){reflow(d,key,soft);return}
 const it=areaItems(key);settle(it,d,soft?it.filter(i=>!isPage(i)):null)}
/* Move mode remembers a "home" spot for every item (taken when it turns on, updated for whatever you place yourself).
   Every move re-flows from those homes, so items you bumped snap back as soon as the intruder leaves. Most recently placed wins a contested spot. */
let homeMap=null,savedSnap=null,homeSeq=0,movedF=false;
const homeRank=i=>{const h=homeMap&&homeMap.get(i.id);return h?h.t:0};
function homeStart(){const cid=appData.activeChapterId;homeMap=new Map();homeSeq=0;movedF=false;
 appData.pages.filter(p=>p.chapterId===cid).concat(getCons()).forEach(i=>{if(i.x!==undefined&&i.y!==undefined)homeMap.set(i.id,{x:i.x,y:i.y,t:0})});savedSnap=snapshot()}
function commitHome(d){if(!homeMap)return;homeMap.set(d.id,{x:d.x,y:d.y,t:++homeSeq});movedF=true;$('save-layout').hidden=false}
function reflow(d,key,soft){const cid=appData.activeChapterId;
 appData.pages.filter(p=>p.chapterId===cid).concat(getCons()).forEach(i=>{const h=homeMap.get(i.id);if(i!==d&&h){i.x=h.x;i.y=h.y}});
 const cmp=(a,b)=>homeRank(b)-homeRank(a)||a.y-b.y||a.x-b.x;
 [''].concat(getCons().map(c=>c.id)).forEach(k=>{const it=areaItems(k);
  if(k===key)settle(it,d,soft?it.filter(i=>!isPage(i)):null,cmp);else settle(it,null,null,cmp)})}
function saveLayout(){if(!editMode)return;persistLocal();setEdit(false,true,true);showToast('Layout saved.')}
function findSpot(items,w,h,cols,pad){const L=items.filter(i=>i.x!==undefined&&i.y!==undefined),mx=Math.max(pad,cols-pad-w);
 for(let y=pad;y<6000;y++)for(let x=pad;x<=mx;x++){const r={x:x-pad,y:y-pad,w:w+2*pad,h:h+2*pad};if(!L.some(i=>hits(r,i)))return{x,y}}
 return{x:pad,y:pad}}
function packItems(items,cols,pad){items.forEach(d=>{if(d.x!==undefined&&d.y!==undefined)return;d.x=d.y=undefined;const s=findSpot(items,d.w,d.h,cols,pad);d.x=s.x;d.y=s.y;layoutDirty=true})}
function sizePages(pages,cols,pad){pages.forEach(p=>{const n=nodes.get(p.id);if(!n)return;
 if(p.isWidget&&p.widgetType==='schedule'&&!p.hFix){/* one-time: old schedule widgets were saved far too tall */p.hFix=1;p.h=0;p.w=Math.max(p.w||0,36);layoutDirty=true}
 if(!(p.w>0)){p.w=Math.max(MIN_PW,Math.min(DEF_PW,cols-2*pad));layoutDirty=true}
 if(!(p.h>0)){/* no saved height: fit the text, up to a cap */n.style.transition='none';n.style.width=p.w*GRID+'px';n.style.height='auto';const px=n.offsetHeight;n.style.height='';n.style.width='';n.style.transition='';p.h=clamp(Math.ceil(px/GRID),MIN_PH,DEF_MAXH);layoutDirty=true}
})}
function ensureLayout(){const cid=appData.activeChapterId,cons=getCons(),wc=Math.max(24,Math.floor($('ws').clientWidth/workspaceZoom()/GRID));
 cons.filter(c=>c.collapsed&&!(c.expandedHeight>0)).forEach(c=>collapseBoard(c,true));
 const loose=appData.pages.filter(p=>p.chapterId===cid&&!p.containerId);
 sizePages(loose,wc,PAD);
 packItems(loose.concat(cons.filter(c=>!c.mig)),wc,PAD);
 const old=cons.filter(c=>c.mig);/* boards from the old layout slot in below the loose pages */
 if(old.length){const b=loose.reduce((m,p)=>Math.max(m,p.y+p.h),0);old.forEach(c=>{c.x=c.x||0;c.y=(c.y||0)+(b?b+PAD:0);delete c.mig});layoutDirty=true}
 cons.forEach(c=>{const kids=appData.pages.filter(p=>p.chapterId===cid&&p.containerId===c.id),cols=boardCols(c),pad=snapOn()?SNAP_GAP:1,fresh=kids.some(k=>k.x===undefined||k.y===undefined);sizePages(kids,cols,pad);packItems(kids,cols,pad);if(fresh&&snapOn())growBoard(c)});
 settle(areaItems(''),null);cons.forEach(c=>settle(areaItems(c.id),null))}
function applyRect(d,n){n.style.left=d.x*GRID+'px';n.style.top=d.y*GRID+'px';n.style.width=d.w*GRID+'px';n.style.height=d.h*GRID+'px';
 if(isPage(d)){n.classList.toggle('n1',d.w<34);n.classList.toggle('n2',d.w<27)}}
function applyAll(){const cid=appData.activeChapterId;
 appData.pages.forEach(p=>{if(p.chapterId!==cid||p.x===undefined)return;const n=nodes.get(p.id);if(n)applyRect(p,n)});
 getCons().forEach(c=>{const n=nodes.get(c.id);if(n&&c.x!==undefined)applyRect(c,n)})}
function fitAll(){const wsc=$('wsc');let b=0,r=0;
 areaItems('').forEach(d=>{if(d.x===undefined)return;b=Math.max(b,d.y+d.h);r=Math.max(r,d.x+d.w)});
 wsc.style.height=Math.max(b+PAD_B,MIN_WS)*GRID+'px';wsc.style.minWidth='max(100%,'+(r+PAD)*GRID+'px)';
 getCons().forEach(c=>{const n=nodes.get(c.id);if(!n)return;const can=n.querySelector('.bcan');let cb=0,cr=0;
  areaItems(c.id).forEach(d=>{if(d.x===undefined)return;cb=Math.max(cb,d.y+d.h);cr=Math.max(cr,d.x+d.w)});
  can.style.minHeight='max(100%,'+(cb+PAD)*GRID+'px)';can.style.minWidth='max(100%,'+(cr+PAD)*GRID+'px)'})}
function revealNode(id){const n=nodes.get(id);if(n)setTimeout(()=>{try{n.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduceMotion()?'auto':'smooth'})}catch(e){n.scrollIntoView()}},30)}
/* global move / edit mode */
function setEdit(on,quiet,keep){if(ps)cancelPs();on=!!on;let rv=false;
 if(on&&!editMode)homeStart();
 if(!on&&editMode&&movedF&&!keep&&savedSnap){restoreBase(savedSnap);rv=true}/* toggled off without Save: back to the last saved layout */
 if(!on){homeMap=null;savedSnap=null;movedF=false}
 editMode=on;document.body.classList.toggle('edit',editMode);$('save-layout').hidden=true;
 const b=$('edit-toggle');b.classList.toggle('on',editMode);b.setAttribute('aria-pressed',editMode?'true':'false');
 b.title=editMode?'Move mode is on. Click to lock the layout':'Move / edit layout';$('edit-hint').hidden=!editMode;$('snap-toggle').hidden=!editMode;syncSnap();closeMenus();
 if(rv){persistLocal();renderPages()}
 if(!quiet)showToast(rv?'Move mode off. Unsaved changes were discarded. Press Save to keep them.':editMode?'Move mode on. Drag pages and boards, drag their edges to resize.':'Layout locked.')}
function fitPageHeight(id){const p=appData.pages.find(x=>x.id===id),n=nodes.get(id);if(!p||!n)return;
 const prev=n.style.height;n.style.transition='none';n.style.height='auto';const px=n.offsetHeight;n.style.height=prev;n.style.transition='';
 placeItem(p,{x:p.x,y:p.y,w:p.w,h:clamp(Math.ceil(px/GRID),MIN_PH,MAX_U)},keyOf(p));autoFit(keyOf(p),false);persistLocal();applyAll();fitAll()}
function gripKey(e,id){const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!k||!editMode)return;
 const d=findItem(id);if(!d||d.x===undefined)return;e.preventDefault();
 const s=e.shiftKey?5:1,m=minsOf(d),r={x:d.x,y:d.y,w:d.w,h:d.h};
 if(e.altKey){r.w=clamp(r.w+k[0]*s,m[0],MAX_U);r.h=clamp(r.h+k[1]*s,m[1],MAX_U)}else{r.x=Math.max(0,r.x+k[0]*s);r.y=Math.max(0,r.y+k[1]*s)}
 placeItem(d,r,keyOf(d));autoFit(keyOf(d),false);commitHome(d);persistLocal();applyAll();fitAll()}
/* pointer drag + resize (mouse, touch, pen). Only active in move mode */
function snapshot(){const cid=appData.activeChapterId;
 return appData.pages.filter(p=>p.chapterId===cid).map(p=>({d:p,pg:1,x:p.x,y:p.y,w:p.w,h:p.h,c:p.containerId||''})).concat(getCons().map(c=>({d:c,x:c.x,y:c.y,w:c.w,h:c.h})))}
function restoreBase(b){(b||ps.base).forEach(s=>{const d=s.d;d.x=s.x;d.y=s.y;d.w=s.w;d.h=s.h;if(s.pg)d.containerId=s.c})}
function layoutDown(e){if(!editMode||ps||e.button>0)return;const t=e.target;if(!t.closest||t.closest('button,a,.menu'))return;
 const rz=t.closest('.rz'),host=rz?rz.parentElement:(t.closest('.card')||t.closest('.cbox'));if(!host)return;
 if(!rz&&host.classList.contains('cbox')&&t.classList.contains('cin')&&(e.offsetX>t.clientWidth||e.offsetY>t.clientHeight))return;/* scrollbar */
 const d=findItem(host.dataset.pid||host.dataset.cid);if(!d||d.x===undefined)return;
 e.preventDefault();closeMenus();
 ps={d,host,kind:isPage(d)?'page':'board',rz:rz?rz.dataset.d:'',sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,pid:e.pointerId,on:false,raf:0,ghost:null,ox:0,oy:0,base:snapshot(),r0:{x:d.x,y:d.y,w:d.w,h:d.h}};
 addEventListener('pointermove',psMove);addEventListener('pointerup',psUp);addEventListener('pointercancel',psCancel);
 if(ps.rz)psBegin()}
function psMove(e){if(!ps||e.pointerId!==ps.pid)return;ps.x=e.clientX;ps.y=e.clientY;
 if(!ps.on&&Math.hypot(ps.x-ps.sx,ps.y-ps.sy)>=4)psBegin();
 if(ps.ghost)placeGhost()}
function psBegin(){const r=ps.host.getBoundingClientRect();ps.on=true;
 if(ps.rz){document.body.classList.add('rszing');ps.host.classList.add('rsz');
  document.body.style.setProperty('--rc',{n:'ns-resize',s:'ns-resize',e:'ew-resize',w:'ew-resize',ne:'nesw-resize',sw:'nesw-resize',nw:'nwse-resize',se:'nwse-resize'}[ps.rz])}
 else{document.body.classList.add('dragging-page');ps.ox=ps.sx-r.left;ps.oy=ps.sy-r.top;
  const g=ps.host.cloneNode(true);g.querySelectorAll('.menu,.rz').forEach(n=>n.remove());g.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
  g.removeAttribute('data-pid');g.removeAttribute('data-cid');g.classList.remove('fi','zone-on','ph-drag');g.classList.add('ghost');g.style.width=r.width/workspaceZoom()+'px';g.style.height=r.height/workspaceZoom()+'px';g.style.transformOrigin='top left';
  document.body.append(g);ps.ghost=g;ps.host.classList.add('ph-drag');placeGhost()}
 ps.raf=requestAnimationFrame(psTick)}
function placeGhost(){ps.ghost.style.transform='translate('+(ps.x-ps.ox)+'px,'+(ps.y-ps.oy)+'px) scale('+workspaceZoom()+')'+(ps.kind==='page'?' rotate(1.2deg)':'')}
function psTick(){if(!ps||!ps.on)return;autoScroll();const k=ps.x+'|'+ps.y+'|'+document.querySelector('main').scrollTop+'|'+$('ws').scrollLeft;if(k!==ps.lk){ps.lk=k;preview()}ps.raf=requestAnimationFrame(psTick)}
function pickArea(){if(ps.kind!=='page')return '';const wr=$('wsc').getBoundingClientRect(),b0=ps.r0;
 const unit=GRID*workspaceZoom(),cl=ps.x-ps.ox,ct=ps.y-ps.oy,cw=b0.w*unit,chh=b0.h*unit;let best='',bo=0;
 for(const s of ps.base){if(s.pg||s.d.collapsed)continue;/* boards, at their resting spots */
  const l=wr.left+s.x*unit,t=wr.top+s.y*unit,r=l+s.w*unit,b=t+s.h*unit;
  if(ps.x>=l&&ps.x<=r&&ps.y>=t&&ps.y<=b)return s.d.id;
  const o=Math.max(0,Math.min(r,cl+cw)-Math.max(l,cl))*Math.max(0,Math.min(b,ct+chh)-Math.max(t,ct));
  if(o>bo){bo=o;best=s.d.id}}
 return bo>=cw*chh*.5?best:''}
/* where the item would land, snapped to the grid; everything it overlaps is pushed down out of the way */
function preview(final){const d=ps.d,b=ps.r0;restoreBase();let key,r,sn=null,cv=null;const snap=snapOn();
 document.querySelectorAll('.sguide').forEach(n=>n.remove());
 if(ps.rz){key=keyOf(d);const z=ps.rz,m=minsOf(d),dx=Math.round((ps.x-ps.sx)/(GRID*workspaceZoom())),dy=Math.round((ps.y-ps.sy)/(GRID*workspaceZoom()));
  let w=b.w,h=b.h,x=b.x,y=b.y;
  if(z.includes('e'))w=b.w+dx;if(z.includes('w'))w=b.w-dx;if(z.includes('s'))h=b.h+dy;if(z.includes('n'))h=b.h-dy;
  w=clamp(w,m[0],MAX_U);h=clamp(h,m[1],MAX_U);
  const bf=(snap&&!isPage(d))?boardFit(d):null;/* with snapping a board cannot be made smaller than its pages */
  if(bf){w=Math.max(w,bf.w);h=Math.max(h,bf.h)}
  if(z.includes('w')){x=b.x+b.w-w;if(x<0){x=0;w=b.x+b.w}}
  if(z.includes('n')){y=b.y+b.h-h;if(y<0){y=0;h=b.y+b.h}}
  if(z.includes('e')&&!(snap&&key))w=Math.max(bf?bf.w:m[0],Math.min(w,Math.max(areaCols(key,d),b.x+b.w)-x));/* inside a board with snapping, the board grows instead */
  if(d.isWidget&&d.widgetType==='image'&&d.aspect>0){/* a picture keeps its shape, so it always fills the whole card */
   const A=d.aspect;
   if(z==='n'||z==='s')w=Math.round(h/A);else h=Math.round(w*A);
   if(h<m[1]){h=m[1];w=Math.round(h/A)}if(w<m[0]){w=m[0];h=Math.round(w*A)}
   if(h>MAX_U){h=MAX_U;w=Math.round(h/A)}if(w>MAX_U){w=MAX_U;h=Math.round(w*A)}
   x=z.includes('w')?b.x+b.w-w:b.x;y=z.includes('n')?b.y+b.h-h:b.y;
   if(x<0){x=0;w=b.x+b.w;h=Math.round(w*A);if(z.includes('n'))y=b.y+b.h-h}
   if(y<0){y=0;h=b.y+b.h;w=Math.round(h/A);if(z.includes('w'))x=b.x+b.w-w}
   if(z.includes('e')&&!(snap&&key)){const mw=Math.max(areaCols(key,d),b.x+b.w)-x;if(w>mw){w=Math.max(m[0],mw);h=Math.round(w*A);if(z.includes('n'))y=Math.max(0,b.y+b.h-h)}}
  }
  r={x,y,w,h};
  const bd=$('szbadge');bd.style.display='block';bd.textContent=w*GRID+' × '+h*GRID+' px';bd.style.left=(ps.x+16)+'px';bd.style.top=(ps.y+18)+'px'}
 else{key=pickArea();cv=key?nodes.get(key).querySelector('.bcan'):$('wsc');
  if(ps.host.parentNode!==cv)cv.append(ps.host);
  const cr=cv.getBoundingClientRect(),cols=areaCols(key,d),lo=(snap&&key)?SNAP_GAP:0;/* inside a board, keep the fixed gap to its edges */
  const x=clamp(Math.round((ps.x-ps.ox-cr.left)/(GRID*workspaceZoom())),lo,Math.max(lo,cols-b.w-lo)),y=Math.max(lo,Math.round((ps.y-ps.oy-cr.top)/(GRID*workspaceZoom())));
  r={x,y,w:b.w,h:b.h};
  if(snap)sn=snapRect(d,key,r,cols,lo);
  if(isPage(d))d.containerId=key;
  document.querySelectorAll('.cbox.zone-on').forEach(n=>{if(n.dataset.cid!==key)n.classList.remove('zone-on')});
  if(ps.kind==='page'&&key)nodes.get(key).classList.add('zone-on')}
 const soft=!ps.rz&&ps.kind==='page'&&!final;
 placeItem(d,r,key,soft);autoFit(key,soft);
 ps.host.classList.toggle('snap-on',!!(sn&&((sn.x&&sn.x.kind!=='edge')||(sn.y&&sn.y.kind!=='edge'))));
 if(cv)drawGuides(cv,sn,r);
 applyAll();fitAll()}
function autoScroll(){const M=document.querySelector('main'),mr=M.getBoundingClientRect(),W=$('ws'),wr=W.getBoundingClientRect(),step=14;
 if(ps.y<mr.top+96&&M.scrollTop>0)M.scrollTop-=step;else if(ps.y>mr.bottom-56&&M.scrollTop<M.scrollHeight-M.clientHeight-1)M.scrollTop+=step;
 if(W.scrollWidth>W.clientWidth+1){const L=Math.max(wr.left,mr.left),R=Math.min(wr.right,mr.right);
  if(ps.x<L+48&&W.scrollLeft>0)W.scrollLeft-=step;else if(ps.x>R-48&&W.scrollLeft<W.scrollWidth-W.clientWidth-1)W.scrollLeft+=step}}
function endPs(){const s=ps;removeEventListener('pointermove',psMove);removeEventListener('pointerup',psUp);removeEventListener('pointercancel',psCancel);
 cancelAnimationFrame(s.raf);if(s.ghost)s.ghost.remove();s.host.classList.remove('ph-drag','rsz','snap-on');document.querySelectorAll('.sguide').forEach(n=>n.remove());
 document.querySelectorAll('.cbox.zone-on').forEach(n=>n.classList.remove('zone-on'));
 document.body.classList.remove('dragging-page','rszing');$('szbadge').style.display='none';ps=null;return s}
function psUp(e){if(!ps||e.pointerId!==ps.pid)return;
 if(ps.on&&ps.rz&&ps.x===ps.sx&&ps.y===ps.sy){endPs();return}/* just a click on a handle */
 const from=ps.kind==='page'&&!ps.rz?((ps.base||[]).find(b=>b.d===ps.d)||{}).c:'';
 if(ps.on)preview(true);const s=endPs();if(!s.on)return;
 if(from&&from!==(s.d.containerId||''))shrinkBoard(from);/* a page left this board: let the board close up around what is left */
 commitHome(s.d);persistLocal();renderPages()}
function shrinkBoard(id){if(!snapOn())return;const c=appData.containers.find(x=>x.id===id);if(c?.collapsed)return;const f=c&&boardFit(c);if(!f)return;/* empty boards are left as they are */
 const w=Math.max(MIN_BW,f.w),h=Math.max(MIN_BH,f.h);if(w<c.w)c.w=w;if(h<c.h)c.h=h}
function psCancel(e){if(!ps||e.pointerId!==ps.pid)return;cancelPs()}
function cancelPs(){if(!ps)return;if(ps.on)restoreBase();const s=endPs();if(s.on)renderPages()}
/* ---------- containers (free-form board) ---------- */
function inkFor(h){const n=parseInt(h.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255;return (r*299+g*587+b*114)/1000>150?'#1d1b20':'#f4f1f7'}
function applyColors(n,border,bg){const s=n.style;if(typeof bg!=='string')bg='';if(typeof border!=='string')border='';
 if(border)s.setProperty('--cb',border);else s.removeProperty('--cb');
 if(bg){s.setProperty('--cbg',bg);s.setProperty('--cfg',inkFor(bg))}else{s.removeProperty('--cbg');s.removeProperty('--cfg')}}
function buildBox(c,pages){const box=el('section','cbox fi'),bar=el('div','cbar'),body=el('div','cin'),can=el('div','bcan');
 box.dataset.cid=c.id;box.tabIndex=0;box.setAttribute('aria-label',c.name);applyColors(box,c.border,c.bg);
 const mv=el('span','cgrip',ic('move'));mv.tabIndex=0;mv.setAttribute('role','button');mv.title='Drag the board to move it. Alt + arrows resize.';mv.setAttribute('aria-label','Move board '+c.name);mv.addEventListener('keydown',e=>gripKey(e,c.id));
 const nm=el('span','cname');nm.textContent=c.name;nm.title=c.name;
 const cn=el('span','ccount',pages.length+(pages.length===1?' page':' pages'));
 const ed=el('button','ib sm',ic('pen'));ed.title='Edit board';ed.setAttribute('aria-label','Edit board');ed.onclick=()=>openEditContainerModal(c.id);
 const dd=el('div','dd'),db=el('button','ib sm',ic('dots')),m=el('div','menu');m.id='menu-'+c.id;db.title='More';db.setAttribute('aria-label','More board actions');db.onclick=e=>{e.stopPropagation();toggleDropdown(c.id,db)};
 const pa=el('button','mi',ic('paste')+'Paste page here');pa.onclick=()=>startPaste('page',{chapterId:c.chapterId,containerId:c.id});
 const cb=el('button','mi',ic('copy')+'Copy board');cb.onclick=()=>copyBoardData(c.id);
 const pb=el('button','mi',ic('paste')+'Paste board into this chapter');pb.onclick=()=>startPaste('board',{chapterId:c.chapterId});
 const ad=el('button','mi',ic('plus')+'Add page here');ad.onclick=()=>openAddPageModal(c.id);
 const de=el('button','mi del',ic('trash')+'Delete board');de.onclick=()=>deleteContainer(c.id);
 m.append(ad,pa,cb,pb,de);dd.append(db,m);bar.append(mv,nm,cn,ed,dd);
 can.dataset.zone=c.id;
 if(!pages.length)can.append(el('div','bempty','Drag pages here, or use the menu to add one.'));
 pages.forEach(p=>{const n=buildCard(p);nodes.set(p.id,n);can.append(n)});
 body.append(can);box.append(bar,body);addHandles(box);nodes.set(c.id,box);return box}
const cm={border:'',bg:''};
const SWATCH={border:['#e57373','#f0a35e','#e6c34a','#7fc77f','#4db6ac','#64b5f6','#9575cd','#f06292','#9e9e9e','#2b2b2b'],bg:['#fdecea','#fff1e0','#fff9db','#e8f5e9','#e0f2f1','#e3f2fd','#ede7f6','#fce4ec','#eeeeee','#25262b']};
function buildPick(key){const box=$('cpick-'+key);box.innerHTML='';
 const def=el('button','csw def');def.type='button';def.title='Default';def.setAttribute('aria-label','Default color');def.onclick=()=>{cm[key]='';markPick(key);prevC()};box.append(def);
 SWATCH[key].forEach(col=>{const b=el('button','csw');b.type='button';b.style.background=col;b.dataset.c=col;b.title=col;b.setAttribute('aria-label','Color '+col);b.onclick=()=>{cm[key]=col;markPick(key);prevC()};box.append(b)});
 const old=box.parentElement.querySelector('.cw');if(old)old.remove();const cu=el('button','csw custom');cu.type='button';cu.title='Custom color';cu.setAttribute('aria-label','Custom color');cu.onclick=()=>window.toggleCW&&toggleCW(box,key);box.append(cu);markPick(key)}
function markPick(key){const v=cm[key],pre=SWATCH[key];
 [...$('cpick-'+key).children].forEach(n=>{let on;
  if(n.classList.contains('def'))on=!v;
  else if(n.classList.contains('custom')){on=!!v&&!pre.includes(v);n.style.background=on?v:''}
  else on=n.dataset.c===v;
  n.classList.toggle('on',on)})}
function prevC(){applyColors($('cprev'),cm.border,cm.bg);$('cprev-name').textContent=$('container-name-input').value.trim()||'Untitled board'}
function openContainerModal(c){$('container-modal-title').textContent=c?'Edit Board':'Add Board';$('container-id-input').value=c?c.id:'';$('container-name-input').value=c?c.name:'';
 cm.border=c?c.border:'';cm.bg=c?c.bg:'';buildPick('border');buildPick('bg');prevC();$('container-del').style.display=c?'':'none';openModal('container-modal')}
function openAddContainerModal(){if(!curChap()){showToast('Select a chapter first.');return}if(appData.activeChapterId===TOOLS_ID){showToast('Tools only holds widgets.');return}openContainerModal(null)}
function openEditContainerModal(id){const c=appData.containers.find(x=>x.id===id);if(c)openContainerModal(c)}
$('container-name-input').addEventListener('input',prevC);
function saveContainer(){const id=$('container-id-input').value,name=$('container-name-input').value.trim()||'Untitled board';let nid=id;
 if(id){Object.assign(appData.containers.find(c=>c.id===id),{name,border:cm.border,bg:cm.bg})}
 else{nid='k_'+rid();appData.containers.push({id:nid,chapterId:appData.activeChapterId,name,w:DEF_BW,h:DEF_BH,border:cm.border,bg:cm.bg})}
 persistLocal();closeModal('container-modal');renderPages();if(!id)revealNode(nid)}
async function deleteContainer(id){const c=appData.containers.find(x=>x.id===id);if(!c)return;
 if(!await askConfirm('Delete the board "'+c.name+'"? Its pages move back into the workspace.','Delete board'))return;
 if(!appData.containers.some(x=>x.id===id))return;
 appData.pages.forEach(p=>{if(p.containerId===id){p.containerId='';p.x=c.x+(p.x||0);p.y=c.y+5+(p.y||0)}});appData.containers=appData.containers.filter(x=>x.id!==id);
 persistLocal();closeModal('container-modal');renderPages();showToast('Board deleted.')}
/* variables: XXX / DATE / AMT / Y/N / FMT / OPT */
const TOK={XXX:'XXX',XXXNA:'XXX/NA',DATE:'XX/XX/XXXX',AMT:'$XXX',YN:'[Yes]',FMT:'[00 0000 000]'};
const VKIND={'XXX':'text','XXX/NA':'text','XX/XX/XXXX':'date','$XXX':'amt','[Yes]':'bool','[No]':'bool', '[00 0000 000]':'fmt'};
const VLABEL={text:'Fill in text',date:'Fill in date',amt:'Fill in amount',bool:'Toggle yes or no', fmt:'Fill in number', opt:'Select an option'};
const SIMPLE_VAR=/(?<![A-Za-z0-9])(?:XX\/XX\/XXXX|XXX\/NA|\$XXX|XXX)(?![A-Za-z0-9])/y;
const VOPT_RE=/^(?:XXX|\[XXX\]|\$XXX|XX\/XX\/XXXX|\[[0-9 ]+\])$/;/* an option that is itself a variable (a stacked variable) */
/* finds every variable in a spiel. [ ... ] groups may contain other [ ... ] groups, so [N/A|[XXX]] is one variable */
function scanVars(str){const out=[];let i=0;
 const add=(idx,tok)=>{const m=/^\((\d{1,2}(?:\.\d)?)\)/.exec(str.slice(idx+tok.length,idx+tok.length+8));const len=tok.length+(m?m[0].length:0);out.push({index:idx,tok,len,w:m?m[1]:''});return len};/* an optional (width) after a variable is its size in em */
 while(i<str.length){const ch=str[i];
  if(ch==='['&&!(i>0&&/[A-Za-z0-9]/.test(str[i-1]))){let d=0,j=i;for(;j<str.length;j++){if(str[j]==='[')d++;else if(str[j]===']'&&--d===0)break}
   if(j<str.length&&j>i+1&&!/[A-Za-z0-9]/.test(str[j+1]||'')){i+=add(i,str.slice(i,j+1));continue}}
  else if(ch==='X'||ch==='$'){SIMPLE_VAR.lastIndex=i;const m=SIMPLE_VAR.exec(str);if(m){i+=add(i,m[0]);continue}}
  i++}
 return out}
function splitTop(str){const parts=[];let d=0,cur='';for(const c of str){if(c==='[')d++;else if(c===']')d--;if(c==='|'&&d===0){parts.push(cur);cur=''}else cur+=c}parts.push(cur);return parts}
/* the choices of an option variable: [{t:text, k:null}] or, for a stacked variable, [{t:'[XXX]', k:'text'}]. Nested groups are flattened */
function parseOpts(tok){const out=[];
 const walk=str=>splitTop(str).forEach(o=>{const t=o.trim();if(!t)return;
  if(t[0]==='['&&t.endsWith(']')&&splitTop(t.slice(1,-1)).length>1){walk(t.slice(1,-1));return}
  out.push({t,k:VOPT_RE.test(t)?getVarKind(t):null})});
 walk(tok.slice(1,-1));return out}
const phOf=t=>t==='[XXX]'?'XXX':t;
const varVals={};
const variantVals={};
function switchPageVariant(p,vi){if(!p.variants||!Number.isInteger(vi)||!p.variants[vi])return;
 const values=variantVals[p.id]||(variantVals[p.id]={});values[p.activeVariant||0]=varVals[p.id]||{};
 p.activeVariant=vi;p.title=p.variants[vi].title;p.content=p.variants[vi].content;applyVariantImage(p,vi);varVals[p.id]=values[vi]||(values[vi]={});
 persistView();refreshCard(p.id)}

function getVarKind(tok) {
 if(VKIND[tok]) return VKIND[tok];
 if(tok.startsWith('[') && tok.endsWith(']')) {
  if(tok.includes('|')) return 'opt';
  if(/^[0-9 \[\]]+$/.test(tok)) return 'fmt';
 }
 return 'text';
}

function insertVar(kind,ev){
 const t = (activeEditor && (activeEditor.id==='page-title-input'||activeEditor.id==='page-content-input'||(activeEditor.closest&&activeEditor.closest('#page-modal')&&activeEditor.id!=='page-image-alt'))) ? activeEditor : $('page-content-input');
 let s = TOK[kind] || kind; if(!s) return;
 if(kind==='YN'&&ev&&ev.shiftKey)s='[No]';/* Shift + click inserts [No] instead of [Yes] */
 if(kind==='XXX'&&ev&&ev.shiftKey)s='XXX/NA';/* Shift + click inserts XXX/NA: always copies as N/A when empty */
 const v=t.value,a=t.selectionStart,b=t.selectionEnd;
 if(a>0&&/[A-Za-z0-9.,;:!?)\]]/.test(v[a-1]))s=' '+s;
 if(b<v.length&&/[A-Za-z0-9]/.test(v[b]))s+=' ';
 t.focus();t.setSelectionRange(a,b);
 let ok=false;try{ok=document.execCommand('insertText',false,s)}catch(e){}
 if(!ok){t.setRangeText(s,a,b,'end');t.dispatchEvent(new Event('input',{bubbles:true}))}
 autosize(t)
}
function boolDef(tok){return tok==='[No]'?'No':'Yes'}
function setBool(v,val){v.dataset.v=val;v.textContent=val;v.setAttribute('aria-checked',val==='Yes'?'true':'false');v.classList.toggle('yes',val==='Yes');v.classList.toggle('no',val!=='Yes')}
function toggleBool(v){const nv=v.dataset.v==='Yes'?'No':'Yes',m=varVals[v.dataset.pid]||(varVals[v.dataset.pid]={});
 if(nv===boolDef(v.dataset.ph))delete m[v.dataset.i];else m[v.dataset.i]=nv;setBool(v,nv)}
function makeBool(pid,i,tok){const v=el('span','var bool');v.dataset.k='bool';v.dataset.ph=tok;v.dataset.pid=pid;v.dataset.i=i;
 v.tabIndex=0;v.setAttribute('role','switch');v.setAttribute('aria-label',VLABEL.bool);v.title='Click to switch between Yes and No';
 setBool(v,(varVals[pid]||{})[i]||boolDef(tok));return v}
function makePlainOpt(pid, i, tok, opts) {
 const v = el('span', 'var opt dd');
 v.dataset.k = 'opt'; v.dataset.ph = tok; v.dataset.pid = pid; v.dataset.i = i;
 const saved = (varVals[pid]||{})[i];
 const active = saved && opts.includes(saved) ? saved : opts[0];
 const txt = el('span'); txt.textContent = active; v.append(txt);
 v.tabIndex = 0; v.title = 'Click to change';
 v.style.cursor = 'pointer'; v.style.userSelect = 'none'; v.style.borderStyle = 'solid'; v.classList.add('filled');
 v.onclick = (e) => {
  e.stopPropagation();
  const map = varVals[pid] || (varVals[pid] = {});
  if (opts.length === 2) {
   const next = txt.textContent === opts[0] ? opts[1] : opts[0];
   if (next === opts[0]) delete map[i]; else map[i] = next;
   txt.textContent = next;
  } else toggleDropdown(`opt-${pid}-${i}`, v);
 };
 if (opts.length > 2) {
  const m = el('div', 'menu'); m.id = `menu-opt-${pid}-${i}`;
  opts.forEach(opt => {
   const mi = el('button', 'mi'); mi.textContent = opt;
   if (opt === active) mi.style.background = 'var(--pc)';
   mi.onclick = (e) => {
    e.stopPropagation();
    const map = varVals[pid] || (varVals[pid] = {});
    if (opt === opts[0]) delete map[i]; else map[i] = opt;
    txt.textContent = opt;
    [...m.children].forEach(c => c.style.background = c.textContent === opt ? 'var(--pc)' : '');
    closeMenus();
   };
   m.append(mi);
  });
  v.append(m);
 }
 return v;
}
/* an editable variable that lives inside an option list, e.g. [N/A|[XXX]]: shows the default (N/A); click and type to use your own text */
function makeInlineOpt(pid,i,tok,o,back){const vo=o.find(x=>x.k)||o[0],def=phOf(o[0].t),v=el('span','var');
 try{v.contentEditable='plaintext-only'}catch(e){}if(v.contentEditable!=='plaintext-only')v.contentEditable='true';
 v.spellcheck=false;v.dataset.k=vo.k||'text';v.dataset.ph=def;v.dataset.pid=pid;v.dataset.i=i;v.dataset.optdef='1';v.dataset.tok=tok;if(back)v.dataset.back='1';
 v.setAttribute('role','textbox');v.setAttribute('aria-label','Type your own, or leave as '+def);v.setAttribute('autocapitalize','off');v.setAttribute('autocorrect','off');
 v.title='Click and type your own, or leave it as '+def;
 if(!o[0].k)v.classList.add('optdefault');
 const saved=(varVals[pid]||{})[i];if(saved){v.textContent=saved;v.classList.add('filled')}else v.textContent=def==='XXX'?'':def;
 return v}
/* several plain choices plus a typed one: a dropdown, whose last item turns the variable into a typing box */
function makeMultiOpt(pid,i,tok,o){const texts=o.filter(x=>!x.k).map(x=>x.t),saved=(varVals[pid]||{})[i];
 if(saved&&!texts.includes(saved))return makeInlineOpt(pid,i,tok,o,true);
 const v=el('span','var opt dd');v.dataset.k='opt';v.dataset.ph=tok;v.dataset.pid=pid;v.dataset.i=i;
 const def=phOf(o[0].t),active=saved&&texts.includes(saved)?saved:def,txt=el('span');txt.textContent=active;v.append(txt);
 v.tabIndex=0;v.title='Click to change';v.style.cursor='pointer';v.style.userSelect='none';v.style.borderStyle='solid';v.classList.add('filled');
 const mid='opt-'+pid+'-'+i;v.onclick=e=>{e.stopPropagation();toggleDropdown(mid,v)};
 const m=el('div','menu');m.id='menu-'+mid;
 o.forEach(x=>{const mi=el('button','mi');
  if(x.k){mi.textContent='Type your own…';mi.onclick=e=>{e.stopPropagation();closeMenus();const nv=makeInlineOpt(pid,i,tok,o,true);v.replaceWith(nv);nv.focus()}}
  else{mi.textContent=x.t;if(x.t===active)mi.style.background='var(--pc)';
   mi.onclick=e=>{e.stopPropagation();const map=varVals[pid]||(varVals[pid]={});if(!o[0].k&&x.t===o[0].t)delete map[i];else map[i]=x.t;txt.textContent=x.t;[...m.children].forEach(c=>c.style.background=c.textContent===x.t?'var(--pc)':'');closeMenus()}}
  m.append(mi)});
 v.append(m);return v}
function makeOpt(pid,i,tok){const o=parseOpts(tok);if(!o.length)return null;
 if(!o.some(x=>x.k))return makePlainOpt(pid,i,tok,o.map(x=>x.t));
 return o.filter(x=>!x.k).length<=1?makeInlineOpt(pid,i,tok,o,false):makeMultiOpt(pid,i,tok,o)}
function makeVar(pid,i,tok){
 let k=getVarKind(tok);
 if(k==='bool')return makeBool(pid,i,tok);
 if(k==='opt'){const e=makeOpt(pid,i,tok);if(e)return e;k='text'}
 const v=el('span','var');
 try{v.contentEditable='plaintext-only'}catch(e){}
 if(v.contentEditable!=='plaintext-only')v.contentEditable='true';
 v.spellcheck=false;v.dataset.k=k;v.dataset.ph=tok;v.dataset.pid=pid;v.dataset.i=i;
 v.setAttribute('role','textbox');v.setAttribute('aria-label',VLABEL[k]||'Fill in');v.setAttribute('autocapitalize','off');v.setAttribute('autocorrect','off');
 if(k==='fmt')v.setAttribute('inputmode','decimal');
 const saved=(varVals[pid]||{})[i];
 if(saved){v.textContent=saved;v.classList.add('filled')}else v.textContent=(tok==='XXX'||tok==='XXX/NA'||tok==='XX/XX/XXXX'||k==='amt'||k==='fmt')?'':tok;
 if(tok==='XXX/NA')v.dataset.na='1';
 if(k==='fmt')v.dataset.fp=String(tok).replace(/^\[|\]$/g,'');/* the number pattern, shown faintly in N/A mode */
 return v}
function buildSpiel(box,p){box.textContent='';const s=p.content||'';let last=0,i=0;
 for(const m of scanVars(s)){if(m.index>last)box.append(s.slice(last,m.index));{const bv=makeVar(p.id,i++,m.tok);if(m.w&&bv.dataset.k!=='bool'){bv.dataset.w=m.w;bv.style.minWidth=m.w+'em'}box.append(bv)}last=m.index+m.len}
 if(last<s.length)box.append(s.slice(last))}
function unfilledText(k,doc){return doc&&(appData.settings&&appData.settings.copyFill)==='na'?'N/A':k==='date'?'  -  -    ':'    '}
function composeSpiel(p){const vals=varVals[p.id]||{},src=p.content||'';let i=0,blank=0,out='',last=0;const doc=String(p.id).indexOf('cp_')===0;/* N/A mode is for Documentation chats only */
 for(const m of scanVars(src)){out+=src.slice(last,m.index);last=m.index+m.len;
  const v=vals[i++],k=getVarKind(m.tok);let r;
  if(k==='bool')r=v||boolDef(m.tok);
  else if(k==='opt'){const o=parseOpts(m.tok);
   if(v)r=v;else if(!o.length){blank++;r=unfilledText(0,doc)}else if(!o[0].k)r=o[0].t;else{blank++;r=unfilledText(0,doc)}}
  else if(v)r=v;else if(m.tok==='XXX/NA')r='N/A';else{blank++;r=unfilledText(k,doc)}
  out+=r}
 return{text:out+src.slice(last),blank}}
function copyPage(id){const p=appData.pages.find(x=>x.id===id);if(!p)return;if(window.copyHit)return window.copyHit(p,nodes.get(id));/* same "Copied!" pop-up + highlight as Enter in a variable */const r=composeSpiel(p);
 return copyText(r.text,r.blank?'Copied. '+r.blank+(r.blank>1?' variables are':' variable is')+' still blank.':'Copied to clipboard.',()=>{
 const card=nodes.get(id);if(card){card.classList.remove('copy-ok');void card.offsetWidth;card.classList.add('copy-ok');setTimeout(()=>card.classList.remove('copy-ok'),1200)}})}
/* ---------- Documentation chats: up to 3 customers at once ----------
   Each chat holds working COPIES of templates, so filling one in never touches the template itself or another chat.
   Chats live only in sessionStorage: they survive a refresh, are cleared when the tab closes, and are never part of appData, so they never sync or get backed up. */
const CHAT_MAX=3,CHAT_KEY='ataraxia_chats';
let chats=[],chatUI={},_chatT=0;
const CHAT_X='<svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>';
function chatSave(){clearTimeout(_chatT);try{sessionStorage.setItem(CHAT_KEY,JSON.stringify(chats))}catch(e){}}
function chatSaveSoon(){clearTimeout(_chatT);_chatT=setTimeout(chatSave,300)}
function chatRestore(){let s=null;try{s=JSON.parse(sessionStorage.getItem(CHAT_KEY)||'null')}catch(e){}
 chats=(Array.isArray(s)?s:[]).slice(0,CHAT_MAX).filter(c=>c&&typeof c==='object').map(c=>({id:String(c.id||'c'+rid()),name:String(c.name||''),policy:'',eff:'',prem:String(c.prem||''),noted:!!c.noted,note:String(c.note||''),padMin:c.padMin===undefined?true:!!c.padMin,opened:!!c.opened,t0:+c.t0||0,hs:+c.hs||0,
  pages:(Array.isArray(c.pages)?c.pages:[]).filter(p=>p&&typeof p.content==='string').map(p=>({id:String(p.id||'cp_'+rid()),src:p.src||'',title:String(p.title||''),content:p.content,
   variants:Array.isArray(p.variants)&&p.variants.length?p.variants:null,activeVariant:+p.activeVariant||0,vv:p.vv&&typeof p.vv==='object'?p.vv:{},...(Array.isArray(p.checks)?{checks:cleanChecks(p.checks)}:{})}))}));
 chats.forEach(c=>c.pages.forEach(p=>{const a=p.activeVariant||0;varVals[p.id]=p.vv[a]||(p.vv[a]={})}))}/* a page's live values ARE p.vv[its active variant], so saving the chat saves them */
chatRestore();
addEventListener('pagehide',chatSave);document.addEventListener('visibilitychange',()=>{if(document.hidden)chatSave()});
['input','change','focusout','click'].forEach(ev=>$('chats').addEventListener(ev,chatSaveSoon));

/* the "Name: XXX" / "Customer Name: XXX" / "Customer's Name: XXX" fields of a template (not "Name of Driver", not "Old name") */
const NAME_LBL=/^\s*(?:customer[\u2019']?s?\s+name|name)\s*:\s*$/i;
/* session fields: each one fills the template variables whose label matches (the variable must sit right after its label on the same line) */
const CHAT_FIELDS={
 name:{re:NAME_LBL,toks:['XXX','XXX/NA']},
 prem:{re:/^\s*updated\s+premium\s*:\s*$/i,toks:['$XXX']}};/* prem comes from the Quote Formatter */
function fieldIdx(content,key){const f=CHAT_FIELDS[key],out=[];let i=0;
 for(const m of scanVars(content)){if(f.toks.includes(m.tok)){const ls=content.lastIndexOf('\n',m.index-1)+1;if(f.re.test(content.slice(ls,m.index)))out.push(i)}i++}
 return out}
function nameIdx(content){return fieldIdx(content,'name')}
function chatFill(chat,p,vi){/* puts the chat's session fields into one variant's matching variables; returns that variant's values */
 const vals=p.vv[vi]||(p.vv[vi]={}),src=p.variants?p.variants[vi].content:p.content;
 Object.keys(CHAT_FIELDS).forEach(k=>{const n=chat[k];if(!n)return;fieldIdx(src,k).forEach(i=>{if(vals[i]===undefined)vals[i]=n})});
 return vals}
function chatOpenPage(chat,e){chatStart(chat);const s=e.page,vi=e.vi;syncVariantImage(s);const v=s.variants&&s.variants.length?JSON.parse(JSON.stringify(s.variants)):null;
 const p={...pageImageProps(v?v[vi]:s),...(v?{}:ckProps(s)),id:'cp_'+rid(),src:s.id,title:v?v[vi].title:s.title,content:v?v[vi].content:s.content,variants:v,activeVariant:vi,vv:{}};
 if(v)v.forEach(x=>{if(x.checks){const c=cleanChecks(x.checks,true);if(c.length)x.checks=c;else delete x.checks}});
 varVals[p.id]=chatFill(chat,p,vi);chat.pages.unshift(p);chatSave();return p}
function chatVariant(chat,p,vi){p.activeVariant=vi;p.title=p.variants[vi].title;p.content=p.variants[vi].content;applyVariantImage(p,vi);varVals[p.id]=chatFill(chat,p,vi);chatSave()}
function chatSet(chat,root,key,n){/* changing a session field updates every matching variable that still holds the old value (or is empty); anything you typed yourself is left alone */
 const prev=chat[key]||'';chat[key]=n;
 chat.pages.forEach(p=>(p.variants?p.variants.map((_,i)=>i):[0]).forEach(vi=>{
  const vals=p.vv[vi];if(!vals)return;/* a variant you never opened gets the value when you open it */
  fieldIdx(p.variants?p.variants[vi].content:p.content,key).forEach(i=>{const cur=vals[i];
   if(cur===prev||(cur===undefined&&!prev)){if(n)vals[i]=n;else delete vals[i];
    if(vi===(p.activeVariant||0)){const sp=root&&root.querySelector('.var[data-pid="'+p.id+'"][data-i="'+i+'"]');if(sp){sp.textContent=n||(blankTok(sp)?'':sp.dataset.ph);sp.classList.toggle('filled',!!n)}}}})}));
 chatSaveSoon()}
function chatRename(chat,root,n){chatSet(chat,root,'name',n)}
const chatEmpty=c=>!c.name&&!c.policy&&!c.eff&&!c.prem&&!c.note&&!c.pages.length;
function trackOn(){return!(appData&&appData.settings&&appData.settings.pillChats===false)}
function chatStart(c){if(!c.t0&&trackOn()){c.t0=Date.now();chatSave()}}
function endNote(c){if(c.t0&&trackOn()){sumRoll();const ms=Date.now()-c.t0,L=appData.chatLog||(appData.chatLog=[]);showToast('Chat ended \u00b7 '+SmartScheduleManager.clk(ms));L.push({id:'l'+rid(),name:String(c.name||'').trim()||'Chat '+(chats.indexOf(c)+1),ms,at:Date.now()});if(L.length>3000)L.splice(0,L.length-3000);persistLocal();refreshReports()}c.hs=0}
function chatLabel(c){const i=chats.indexOf(c),w=String(c.name||'').trim().split(/\s+/).filter(Boolean);if(!w.length)return'Chat '+(i+1);
 const dup=w[1]&&chats.slice(0,i).some(o=>String(o.name||'').trim().split(/\s+/)[0].toLowerCase()===w[0].toLowerCase());
 return w[0]+(dup?' '+w[1]:'')+' - '+(i+1)}
function openChatDocs(id,pad,name){const c=chats.find(x=>x.id===id);if(!c)return;lastChatId=id;if(pad)c.padMin=false;chatSave();goFixed(DOC_CHATS_ID);renderHero();renderChats();
 setTimeout(()=>{const r=document.querySelector('.chat[data-id="'+id+'"]');if(!r)return;r.scrollIntoView({block:'nearest',behavior:'smooth'});r.classList.remove('srch-flash');void r.offsetWidth;r.classList.add('srch-flash');setTimeout(()=>r.classList.remove('srch-flash'),1200);
  const t=pad?r.querySelector('.chat-pad textarea'):name?r.querySelector('.chat-name'):null;if(t)t.focus()},80)}
function pillNewChat(e){let c=chats.find(x=>!x.t0&&chatEmpty(x));
 if(!c){if(chats.length>=CHAT_MAX){showToast('Up to '+CHAT_MAX+' chats at once. Close one first.');return}
  c={id:'c'+rid(),name:'',policy:'',eff:'',prem:'',noted:false,note:'',padMin:true,pages:[],t0:0,hs:0};chats.push(c)}
 c.t0=trackOn()?Date.now():0;c.hs=0;copyOpening(e);chatSave();/* stays where you are: the arrow next to Hold in the island opens the scratch pad & docs */
 if(appData.activeChapterId===DOC_CHATS_ID){renderHero();renderChats()}
 if(window.SmartScheduleManager)SmartScheduleManager.evaluate()}
function fmtPolicy(v){const d=v.replace(/\D/g,'');if(!/^[\d\s]*$/.test(v)||d.length>9)return v.trim();return[d.slice(0,2),d.slice(2,6),d.slice(6)].filter(Boolean).join(' ')}
function fmtEff(v){if(!/^[\d/]*$/.test(v))return v.trim();return fmtDate(v.replace(/\D/g,'').slice(0,8))}
let lastChatId='',hoveredChatId='';
/* a chat counts as documented once a template from Notations or What if has been copied from it */
function isNotation(p){const sp=appData.pages.find(x=>x.id===p.src);return !!sp&&DOC_LIB.some(l=>l.id===sp.chapterId)}/* Notations and What if both count: a what-if is still documented */
/* the Quote Formatter hands over the new premium: it goes into the chat you used last (or the only one open) */
function quotePremiumToChat(amt){if(!chats.length){showToast('Open a chat in Documentation to receive the premium.');return''}
 const chat=chats.find(c=>c.id===lastChatId)||chats[0],root=document.querySelector('.chat[data-id="'+chat.id+'"]');
 chatSet(chat,root,'prem',amt);const lab=(chat.name.trim()||'Chat '+(chats.indexOf(chat)+1)).toUpperCase();nicePop(null,'Copied to '+lab);return lab}
/* X / trash on a chat: copies the Opening spiel for the next customer and says Nice next to the mouse */
/* the Opening page of the General chapter (of the open book first), e.g. "Thank you for contacting Allstate ... This is Gabriel and I'll be assisting you for today." */
function findOpening(){const cs=appData.chapters||[],ab=appData.activeBookId,chap=p=>cs.find(c=>c.id===p.chapterId);
 const all=appData.pages.filter(p=>!p.isWidget&&/^\s*opening\s*$/i.test(p.title||'')&&chap(p)),inBook=all.filter(p=>chap(p).bookId===ab);
 const gen=l=>l.find(p=>/^\s*general\s*$/i.test(chap(p).name||''));
 return gen(inBook)||inBook[0]||gen(all)||all[0]||null}
const OPEN_NAME_RE=/(\b(?:This is|My name is)\s+)(.+?)(?=\s+and\b|[.,!;\n]|$)/i;/* the name after "This is" / "My name is" (only used when "Your name" is empty) */
const OPEN_DEFAULT="Thank you for contacting Allstate, where you're in good hands. My name is XXX, and I'll be assisting you today.";/* XXX = Settings > Your name */
function openingName(){const p=findOpening();if(!p)return'';const m=OPEN_NAME_RE.exec(composeSpiel(p).text),n=m?m[2].trim():'';return/^(XXX|N\/A|\[.*\])$/.test(n.trim())||!n.trim()?'':n}
/* the opening spiel: the fixed wording above with the name from Settings > Your name. If that is empty, the name already written in the Opening page of General is used */
function openingText(){const me=String((appData.settings||{}).agentName||'').trim()||openingName();return me?OPEN_DEFAULT.replace('XXX',()=>me):''}
const _mouse={x:0,y:0,on:false};addEventListener('pointermove',e=>{_mouse.x=e.clientX;_mouse.y=e.clientY;_mouse.on=true},{passive:true});
function nicePop(e,text){let x,y;/* above the click, or above the mouse when there is no click (e.g. a keyboard paste) */
 if(e&&(e.clientX||e.clientY)){x=e.clientX;y=e.clientY}
 else if(e&&e.currentTarget&&e.currentTarget.getBoundingClientRect){const r=e.currentTarget.getBoundingClientRect();x=r.left+r.width/2;y=r.top}
 else if(_mouse.on){x=_mouse.x;y=_mouse.y}else{x=innerWidth/2;y=innerHeight/2}
 const d=document.createElement('div');d.className='nice-pop'+(text?' long':'');d.textContent=text||'Nice';
 d.style.left=Math.max(40,Math.min(innerWidth-40,x))+'px';d.style.top=Math.max(50,y)+'px';document.body.append(d);setTimeout(()=>d.remove(),text?2300:1000)}
function skipClearOpen(){return !(appData&&appData.settings&&appData.settings.skipClearOpen===false)}
function openingOnce(chat,e){if(skipClearOpen()||chatEmpty(chat)||chat.opened)return;chat.opened=true;chatSave();copyOpening(e)}/* skipped by default (Settings > General > Documentation clear & close); when enabled, copies opening spiel on first clear/close */
function copyOpening(e){const t=openingText();if(!t){showToast('Set your name in Settings (General > Your name) to copy the opening spiel.');return}return copyText(t,false,()=>nicePop(e))}

/* search every template (board name + template or variant title + Notations / What if), one row per variant */
function docIndex(){const cn={};appData.containers.forEach(k=>{cn[k.id]=k.name});const out=[];
 DOC_LIB.forEach((lc,ci)=>appData.pages.forEach(p=>{if(p.chapterId!==lc.id||p.isWidget)return;
  const board=cn[p.containerId]||'';
  (p.variants&&p.variants.length?p.variants.map((v,i)=>({vi:i,title:v.title})):[{vi:0,title:p.title}]).forEach(v=>
   out.push({page:p,vi:v.vi,title:v.title,board,chap:lc.name,ci,hay:(v.title+' '+board+' '+lc.name).toLowerCase(),th:v.title.toLowerCase()}))}));
 return out}
function docSearch(q){const t=q.toLowerCase().split(/\s+/).filter(Boolean);if(!t.length)return[];
 return docIndex().filter(e=>t.every(w=>e.hay.includes(w))).map(e=>({e,s:t.filter(w=>e.th.includes(w)).length})).sort((a,b)=>b.s-a.s||a.e.ci-b.e.ci).map(x=>x.e)}

function chatCard(chat,p,root){
 chatSyncChecks(p);const card=el('div','cp'),h=el('div','cp-h'),t=el('div','cp-t');t.textContent=p.title;
 const cp=el('button','btn tone',ic('copy')+'<span>Copy</span>');cp.title='Copy this note';cp.setAttribute('aria-label','Copy '+p.title);
 cp.onclick=()=>{const r=composeSpiel(p);return copyText(r.text,r.blank?'Copied. '+r.blank+(r.blank>1?' variables are':' variable is')+' still blank.':'Copied to clipboard.',()=>{
  if(!chat.noted&&isNotation(p)){chat.noted=true;chatSave();if(root._flag)root._flag()}})};
 const ed=el('button','ib sm',ic('pen'));ed.title='Edit the template';ed.setAttribute('aria-label','Edit template '+p.title);
 ed.onclick=()=>{if(appData.pages.some(x=>x.id===p.src))openEditPageModal(p.src);else showToast('The original template no longer exists.')};
 const rm=el('button','ib sm',ic('trash'));rm.title='Clear this template';rm.setAttribute('aria-label','Clear '+p.title);
 rm.onclick=()=>{const i=chat.pages.indexOf(p);if(i<0)return;chat.pages.splice(i,1);chatSave();card.remove();if(!chat.pages.length&&root._body)root._body();if(root._flag)root._flag();
  showUndo('Template cleared',()=>{if(chat.pages.indexOf(p)<0){chat.pages.splice(Math.min(i,chat.pages.length),0,p);chatSave();const r=document.querySelector('.chat[data-id="'+chat.id+'"]');if(r&&r._body)r._body()}})};
 h.append(t,cp,ed,rm);card.append(h);
 if(p.variants&&p.variants.length>1){const vb=el('div','cp-v');
  p.variants.forEach((v,i)=>{const b=el('button',i===(p.activeVariant||0)?'on':'');b.type='button';b.textContent=v.title;
   b.onclick=()=>{if(i===(p.activeVariant||0))return;chatVariant(chat,p,i);card.replaceWith(chatCard(chat,p,root))};vb.append(b)});
  card.append(vb)}
 const dok=e=>e.button===0&&e.target instanceof Element&&!card.classList.contains('ck-open')&&!e.target.closest('button,a,input,textarea,select,img,.var,.cp-v,.ck-back,.ck-tab,[contenteditable]:not([contenteditable="false"])');
 card.addEventListener('mousedown',e=>{if(e.detail>1&&dok(e))e.preventDefault()});
 card.addEventListener('dblclick',e=>{if(!dok(e))return;e.preventDefault();getSelection()?.removeAllRanges();if(ckLocked(p)){ckBlocked(card,p);return}cp.click()});
 const c=el('div','cp-c');buildSpiel(c,p);window.PageImages?.mount(c,p);
 const L=pageChecks(p);if(L){/* the title row, variant tabs and text slide together; the checklist card sits behind them */
  const front=el('div','cp-front');front.append(...card.childNodes,c);card.textContent='';card.classList.add('has-ck');
  const hh=front.firstChild;buildChecklistStack(card,p,L,front,document.createDocumentFragment(),{save:chatSaveSoon,alive:()=>chat.pages.includes(p),refresh:()=>card.replaceWith(chatCard(chat,p,root)),minH:Math.min(300,96+L.length*34)});}
 else card.append(c);return card}
function chatEl(chat,idx){
 const root=el('section','chat');root.dataset.id=chat.id;
 const h=el('div','chat-h'),lb=el('b');lb.textContent='Chat '+(idx+1)+':';
 const nm=el('input','chat-name');nm.type='text';nm.placeholder='Customer name';nm.value=chat.name;nm.maxLength=80;nm.spellcheck=false;nm.autocomplete='off';nm.setAttribute('aria-label','Customer name for chat '+(idx+1));
 nm.oninput=()=>{chatStart(chat);chatRename(chat,root,nm.value.trim());root._flag()};
 const flag=el('span','chat-flag');flag.textContent='Notation not yet written';flag.title='Copy a Notations or What if template to clear this';
 root._flag=()=>{flag.hidden=!((chat.name||chat.pages.length)&&!chat.noted)};
 root.addEventListener('focusin',()=>{lastChatId=chat.id});root.addEventListener('pointerdown',()=>{lastChatId=chat.id});
 root.addEventListener('pointerenter',()=>{hoveredChatId=chat.id});root.addEventListener('pointerleave',()=>{if(hoveredChatId===chat.id)hoveredChatId=''});
 const skipO=skipClearOpen();
 const x=el('button','ib sm',CHAT_X);x.title=skipO?'Close this chat':'Close this chat (copies the opening spiel the first time)';x.setAttribute('aria-label','Close chat '+(idx+1));x.onclick=e=>{openingOnce(chat,e);closeChat(chat)};
 const tr=el('button','ib sm',ic('trash'));tr.title=skipO?'Clear this chat (or press Delete while hovering)':'Clear this chat (copies the opening spiel the first time; or press Delete while hovering)';tr.setAttribute('aria-label','Clear chat '+(idx+1));tr.onclick=e=>{openingOnce(chat,e);clearChat(chat)};
 const acts=el('div','chat-acts');acts.append(tr,x);const br=el('span','chat-br');
 h.append(lb,nm,flag);
 const s=el('div','chat-s'),si=el('input');si.type='text';si.autocomplete='off';si.spellcheck=false;si.placeholder='Search templates (e.g. vehicle, payment)';si.setAttribute('aria-label','Search documentation for chat '+(idx+1));s.append(si,acts);
 const res=el('div','chat-res');res.hidden=true;
 const body=el('div','chat-body'),ui=chatUI[chat.id]||(chatUI[chat.id]={sel:0,list:[]});
 const paintBody=()=>{body.innerHTML='';
  if(!chat.pages.length){const em=el('div','chat-empty');em.textContent='';body.append(em);return}
  chat.pages.forEach(p=>body.append(chatCard(chat,p,root)))};
 root._body=paintBody;
 const paintRes=()=>{const q=si.value;res.innerHTML='';if(!q.trim()){res.hidden=true;ui.list=[];return}
  ui.list=docSearch(q).slice(0,40);res.hidden=false;ui.sel=Math.min(ui.sel,Math.max(0,ui.list.length-1));
  if(!ui.list.length){const n=el('div','chat-none');n.textContent='No template matches that.';res.append(n);return}
  ui.list.forEach((e,i)=>{const b=el('button',i===ui.sel?'sel':'');b.type='button';const a=el('span','rt'),c=el('span','rs');a.textContent=e.title;c.textContent=e.chap+' \u203a '+(e.board||'Other');b.append(a,c);b.onclick=()=>pick(e);res.append(b)})};
 const pick=e=>{chatOpenPage(chat,e);si.value='';ui.sel=0;paintRes();paintBody();body.scrollTop=0;renderHero();root._flag()};
 si.oninput=()=>{ui.sel=0;paintRes()};
 si.onkeydown=e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!ui.list.length)return;e.preventDefault();ui.sel=(ui.sel+(e.key==='ArrowDown'?1:-1)+ui.list.length)%ui.list.length;paintRes();const b=res.children[ui.sel];if(b&&b.scrollIntoView)b.scrollIntoView({block:'nearest'})}
  else if(e.key==='Enter'){if(ui.list[ui.sel]){e.preventDefault();pick(ui.list[ui.sel])}}
  else if(e.key==='Escape'){si.value='';paintRes()}};
 root.append(h,s,res,body);paintBody();root._flag();
 /* scratch pad: lower third of the chat. Trash clears it, the chevron (or its bar) minimizes it */
 const pad=el('div','chat-pad'),pdh=el('div','chat-pad-h'),pdt=el('b');pdt.textContent='Scratch pad';
 const pcl=el('button','ib sm',ic('trash')),pta=el('textarea');
 pcl.type='button';pcl.title='Clear the scratch pad';pcl.setAttribute('aria-label','Clear scratch pad for chat '+(idx+1));
 pta.placeholder='';pta.spellcheck=false;pta.value=chat.note||'';pta.setAttribute('aria-label','Scratch pad for chat '+(idx+1));
 const paintNote=()=>pdt.classList.toggle('has',!!pta.value.trim());
 const paintMin=()=>{pad.classList.toggle('min',!!chat.padMin);pdh.title=chat.padMin?'Click to expand the scratch pad':'Click to minimize the scratch pad'};
 const toggle=()=>{chat.padMin=!chat.padMin;paintMin();chatSave()};
 pdh.addEventListener('click',e=>{if(!e.target.closest('button'))toggle()});
 pta.addEventListener('input',()=>{chat.note=pta.value;paintNote();chatSaveSoon()});
 pcl.onclick=()=>{const old=pta.value;if(!old.trim()){showToast('The scratch pad is already empty.');return}
  pta.value='';chat.note='';paintNote();chatSave();
  showUndo('Scratch pad cleared',()=>{if(!chats.includes(chat))return false;chat.note=old;chatSave();
   const t=document.querySelector('.chat[data-id="'+chat.id+'"] .chat-pad textarea');if(t){t.value=old;t.dispatchEvent(new Event('input'))}})};
 pdh.append(pdt,pcl);pad.append(pdh,pta);root.append(pad);paintMin();paintNote();
 return root}
function renderChats(){if(window.SmartScheduleManager)setTimeout(()=>SmartScheduleManager.paintChats(),0);const box=$('chats');box.innerHTML='';
 if(!chats.length){const e=el('div','chats-none');const b=el('button','btn fill','+ New chat');b.onclick=addChat;e.append(b);box.append(e);return}
 chats.forEach((c,i)=>box.append(chatEl(c,i)))}
function addChat(a){if(chats.length>=CHAT_MAX){showToast('Up to '+CHAT_MAX+' chats at once. Close one first.');return}
 const c={id:'c'+rid(),name:'',policy:'',eff:'',prem:'',noted:false,note:'',padMin:true,pages:[],t0:trackOn()?Date.now():0,hs:0};lastChatId=c.id;chats.push(c);if(a!=='silent'&&trackOn())copyOpening(a&&a.clientX!==undefined?a:null);chatSave();renderHero();renderChats();
 const n=document.querySelector('.chat[data-id="'+c.id+'"] .chat-name');if(n)n.focus()}
function clearChat(chat){/* empties the chat (every field and every template) but keeps the window */
 if(chatEmpty(chat)){if(chat.t0){endNote(chat);chat.t0=0;chatSave();renderChats()}return}
 const ent=chatTrashPush(chat,chats.indexOf(chat));
 endNote(chat);/* before the name is cleared, so the history keeps the customer name */
 chat.name=chat.policy=chat.eff=chat.prem=chat.note='';chat.noted=false;chat.opened=false;chat.pages=[];chat.t0=0;chatSave();renderChats();
 if(ent)showUndo('Chat cleared',()=>chatUndoEntry(ent))}
function closeChat(chat){const i=chats.indexOf(chat);if(i<0)return;const ent=chatTrashPush(chat,i);endNote(chat);chats.splice(i,1);chatSave();renderHero();renderChats();if(ent)showUndo('Chat closed',()=>chatUndoEntry(ent))
 }
/* cleared / closed chats are kept (this tab only) so the Undo button can bring them back. A restored chat comes back WITHOUT a handling timer, so it never returns to the island pill */
const CHAT_TRASH_KEY='ataraxia_chat_trash';let chatTrash=[];
function trashSave(){try{sessionStorage.setItem(CHAT_TRASH_KEY,JSON.stringify(chatTrash))}catch(e){}}
function trashRestore(){try{const s=JSON.parse(sessionStorage.getItem(CHAT_TRASH_KEY)||'null');chatTrash=(Array.isArray(s)?s:[]).filter(x=>x&&x.chat&&Array.isArray(x.chat.pages)).slice(-30)}catch(e){chatTrash=[]}}
function paintTrashBtn(){const b=$('undo-chat-btn');if(!b)return;{const u=$('undo-last-btn');if(u){u.disabled=!chatTrash.length;u.title=chatTrash.length?'Restore the last cleared or closed chat':'No cleared chats to restore'}}const n=chatTrash.length,s=b.querySelector('span');b.disabled=false;if(s)s.textContent=n?'History ('+n+')':'History';b.title=n?'Chats you cleared or closed in this tab ('+n+' of 30 kept)':'History: chats you clear or close are listed here'}
let histOpen=null;
function histText(p){const a=p.activeVariant||0,old=varVals[p.id];varVals[p.id]=(p.vv&&p.vv[a])||{};let t='';try{t=composeSpiel(p).text}catch(e){t=String(p.content||'')}if(old===undefined)delete varVals[p.id];else varVals[p.id]=old;return t}
function histFill(m,btn){const ol=m.querySelector('.hx-l'),keep=ol?ol.scrollTop:0;m.innerHTML='';let sel=null;
 const hd=el('div','hx-h');hd.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';const ht=el('b');ht.textContent='History';const hs=el('small');hs.textContent=chatTrash.length+' of 30 \u00b7 this tab only';hd.append(ht,hs);m.append(hd);
 const L=el('div','hx-l');m.append(L);
 if(!chatTrash.length){const q=el('div','hx-empty');q.textContent='Chats you clear or close will be listed here.';L.append(q)}
 for(let i=chatTrash.length-1;i>=0;i--){const e=chatTrash[i],c=e.chat,box=el('div','hx-e'+(histOpen===e?' open':'')),row=el('div','hx-r');row.tabIndex=0;row.setAttribute('role','button');row.setAttribute('aria-expanded',String(histOpen===e));row.title='Preview this chat';
  const nm=String(c.name||'').trim()||'No name',tp=(c.pages||[]).map(p=>p.title).filter(Boolean).join(' / '),n=el('div','hx-n'),b=el('b');b.textContent=nm;n.append(b);if(tp){const sp=el('span');sp.textContent=' - '+tp;n.append(sp)}
  const ch=document.createElementNS('http://www.w3.org/2000/svg','svg');ch.setAttribute('viewBox','0 0 24 24');ch.setAttribute('class','hx-c');ch.setAttribute('aria-hidden','true');ch.innerHTML='<path d="M9 6l6 6-6 6"/>';
  const tm=el('span','hx-t');tm.textContent=e.ts?new Date(e.ts).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):'';if(!tm.textContent)tm.hidden=true;
  const rb=el('button','hx-b');rb.type='button';rb.title='Restore this chat';rb.setAttribute('aria-label','Restore '+nm);rb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/></svg>';
  rb.onclick=ev=>{ev.stopPropagation();if(chatUndoEntry(e)){histOpen=null;closeMenus();showToast('Chat restored.')}else histFill(m,btn)};
  rb.onkeydown=ev=>ev.stopPropagation();
  const tog=()=>{histOpen=histOpen===e?null:e;histFill(m,btn);const r=m.getBoundingClientRect();placeMenu(m,r.left,r.top)};row.onclick=tog;row.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();tog()}};
  row.append(ch,n,tm,rb);box.append(row);
  if(histOpen===e){sel=box;const pv=el('div','hx-p');(c.pages||[]).forEach(p=>{const h4=el('h4');h4.textContent=p.title||'Template';const pre=el('pre');pre.textContent=histText(p);pv.append(h4,pre)});if(!(c.pages||[]).length){const q=el('div','hx-empty');q.textContent='No templates in this chat.';pv.append(q)}box.append(pv)}
  L.append(box)}
 L.scrollTop=keep;if(sel){const a=sel.getBoundingClientRect(),z=L.getBoundingClientRect();if(a.bottom>z.bottom)L.scrollTop+=Math.min(a.bottom-z.bottom+8,a.top-z.top-4);else if(a.top<z.top)L.scrollTop-=z.top-a.top+8}}
function histToggle(btn){let m=$('menu-hist');if(!m){m=el('div','menu');m.id='menu-hist';m.onclick=e=>e.stopPropagation();document.body.append(m)}histOpen=null;histFill(m,btn);toggleDropdown('hist',btn)}
function chatTrashPush(chat,at){if(chatEmpty(chat))return null;const e={at,ts:Date.now(),chat:JSON.parse(JSON.stringify(chat))};e.chat.t0=0;e.chat.hs=0;chatTrash.push(e);if(chatTrash.length>30)chatTrash.shift();trashSave();paintTrashBtn();return e}
function chatUndo(e){const c=e.chat,slot=(chats[e.at]&&chatEmpty(chats[e.at])&&!chats[e.at].t0)?chats[e.at]:chats.find(x=>chatEmpty(x)&&!x.t0);let r;
 if(slot){Object.assign(slot,{name:c.name,policy:c.policy,eff:c.eff,prem:c.prem,note:c.note,noted:c.noted,padMin:c.padMin,opened:!!c.opened,pages:c.pages,t0:0,hs:0});r=slot}
 else if(chats.length<CHAT_MAX){r=Object.assign({},c,{id:'c'+rid(),t0:0,hs:0});chats.splice(Math.min(e.at,chats.length),0,r)}
 else{showToast('All '+CHAT_MAX+' chat slots are in use. Close or clear a chat first.');return false}
 r.pages.forEach(p=>{const a=p.activeVariant||0;if(!p.vv)p.vv={};varVals[p.id]=p.vv[a]||(p.vv[a]={})});
 lastChatId=r.id;chatSave();renderHero();renderChats();return true}
function chatUndoEntry(e){if(!chatTrash.includes(e))return true;if(!chatUndo(e))return false;chatTrash.splice(chatTrash.indexOf(e),1);trashSave();paintTrashBtn();return true}
function undoLastChat(){const e=chatTrash[chatTrash.length-1];if(!e){showToast('No cleared chats to restore.');return}if(chatUndoEntry(e))showToast('Chat restored.')}
trashRestore();

function fmtDate(d){return d.length>4?d.slice(0,2)+'-'+d.slice(2,4)+'-'+d.slice(4):d.length>2?d.slice(0,2)+'-'+d.slice(2):d}
function caretOff(v){const s=getSelection();if(!s.rangeCount||!v.contains(s.anchorNode))return null;const r=s.getRangeAt(0).cloneRange();r.selectNodeContents(v);r.setEnd(s.anchorNode,s.anchorOffset);return r.toString().length}
function setCaret(v,n){const tn=v.firstChild;if(!tn)return;const r=document.createRange();r.setStart(tn,Math.min(n,tn.length));r.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(r)}
function selectAllIn(v){if(document.activeElement!==v)return;
 if(!v.classList.contains('filled')&&v.textContent!=='')v.textContent='';/* still showing its placeholder: empty it, so no piece of XXX is left behind. It comes back on its own if you leave it blank */
 const r=document.createRange();r.selectNodeContents(v);const s=getSelection();s.removeAllRanges();s.addRange(r)}
function commitVar(v){const k=v.dataset.k,t=v.textContent.trim();
 const filled=t!==''&&t!==v.dataset.ph&&!(k==='amt'&&/^[+-]?\$?$/.test(t));
 const m=varVals[v.dataset.pid]||(varVals[v.dataset.pid]={});
 if(filled){m[v.dataset.i]=t;v.classList.add('filled')}else{delete m[v.dataset.i];v.classList.remove('filled')}
 return filled}
function blankTok(v){return (v.dataset.k==='text'&&(v.dataset.ph==='XXX'||v.dataset.ph==='XXX/NA'))||(v.dataset.k==='date'&&v.dataset.ph==='XX/XX/XXXX')||((v.dataset.k==='amt'||v.dataset.k==='fmt')&&!v.dataset.optdef)}
function finishVar(v){const f=commitVar(v);if(f)v.textContent=v.textContent.trim();else v.textContent=blankTok(v)?'':v.dataset.ph;
 if(!f&&v.dataset.back&&v.isConnected)v.replaceWith(makeVar(v.dataset.pid,v.dataset.i,v.dataset.tok))}/* a typed choice was cleared: back to the dropdown */
function insertIntoVar(v,t){v.focus();let ok=false;try{ok=document.execCommand('insertText',false,t)}catch(e){}
 if(!ok){const s=getSelection();if(!s.rangeCount)return;const r=s.getRangeAt(0);r.deleteContents();const n=document.createTextNode(t);r.insertNode(n);r.setStartAfter(n);r.collapse(true);s.removeAllRanges();s.addRange(r);v.dispatchEvent(new Event('input',{bubbles:true}))}}
function pasteIntoVar(v,raw){let t=String(raw||'').replace(/\s*[\r\n]+\s*/g,' ').trim();
 if(v.dataset.k==='date'&&/^\d{5,8}$/.test(t))t=fmtDate(t);
 if(t)insertIntoVar(v,t)}
function onVarInput(v,e){const k=v.dataset.k;
 if(v.childElementCount||/[\r\n]/.test(v.textContent)){const c=caretOff(v);v.textContent=v.textContent.replace(/\s*[\r\n]+\s*/g,' ');setCaret(v,c==null?v.textContent.length:c)}
 const t=v.textContent;
 if(k==='amt'){
  // Allow empty, bare sign/dollar while typing, or any freeform text/phrases (e.g. "Increased to $200")
  if(!t||/^[+-]?\$?$/.test(t)){/* keep as typed */}
  else{
   const m=/^\s*([+-])?\s*\$?\s*([+-])?\s*([\d.,]+)\s*$/.exec(t);
   if(m){
    const off=caretOff(v),sgn=m[1]||m[2]||'';
    let n=m[3];const d=n.indexOf('.');if(d>=0)n=n.slice(0,d+1)+n.slice(d+1).replace(/\./g,'');
    const want=sgn+'$'+n;
    if(t!==want){
     const before=t.slice(0,off==null?t.length:off);
     const keepDig=before.replace(/[^\d.,]/g,'').length;
     const pos=(sgn?1:0)+1+Math.min(keepDig,n.length);
     v.textContent=want;setCaret(v,Math.min(pos,want.length));
    }
   }else if(/^\$[A-Za-z]/.test(t)){
    const off=caretOff(v);v.textContent=t.slice(1);setCaret(v,Math.max(0,(off==null?t.length:off)-1));
   }
  }
 }
 else if(k==='fmt'&&v.dataset.optdef&&/[A-Za-z]/.test(t)){/* allow text inside optional formatted var */}
 else if(k==='fmt'){
  const off=caretOff(v);
  const pattern = v.dataset.ph.slice(1, -1);
  let raw = t.replace(/\D/g, '');
  let want = '';
  let rIdx = 0;
  for(let i=0; i<pattern.length; i++) {
   if(rIdx >= raw.length) break;
   if(pattern[i] === ' ') want += ' ';
   else { want += raw[rIdx]; rIdx++; }
  }
  if(t!==want){
   const keep=t.slice(0,off==null?t.length:off).replace(/\D/g,'').length;
   v.textContent=want;
   let nc = 0, kCount = 0;
   for(let i=0; i<want.length; i++){
    if(kCount === keep) break;
    if(want[i] !== ' ') kCount++;
    nc++;
   }
   setCaret(v,nc);
  }
 }
 else if(k==='date'&&e.inputType&&e.inputType.indexOf('insert')===0&&/^\d+$/.test(e.data||'')&&/^[\d-]*$/.test(t)&&caretOff(v)===t.length){
  const d=t.replace(/\D/g,'');
  if(d.length<=8&&[...t].every((c,i)=>c!=='-'||i===2||i===5)){const f=fmtDate(d);if(f!==t){v.textContent=f;setCaret(v,f.length)}}}
 commitVar(v)}
(function(){const M=document.querySelector('main'),
  vOf=e=>e.target&&e.target.closest?e.target.closest('.var:not(.bool):not(.opt)'):null,
  bOf=e=>e.target&&e.target.closest?e.target.closest('.var.bool'):null;
 M.addEventListener('focusin',e=>{const v=vOf(e);if(v)setTimeout(()=>selectAllIn(v),0)});
 M.addEventListener('focusout',e=>{const v=vOf(e);if(v)finishVar(v);const cd=e.target.closest&&e.target.closest('.card');if(cd&&cd._chain&&!(e.relatedTarget&&cd.contains(e.relatedTarget)))cd._chain=false});
 M.addEventListener('click',e=>{const b=bOf(e);if(b)toggleBool(b)});
 M.addEventListener('keydown',e=>{const b=bOf(e);if(b){if(e.key===' '){e.preventDefault();toggleBool(b)}else if(e.key==='Enter'){e.preventDefault();if(!e.repeat)enterCopy(b)}return}
  const v=vOf(e);if(v&&(e.key==='Enter'||e.key==='Escape')){e.preventDefault();const c=v.closest('.card');
   if(c&&c._chain){if(e.key==='Escape')c._chain=false;else{if(e.repeat)return;
    const vs=[...c.querySelectorAll('.var[contenteditable]')].filter(x=>x===v||!(x.dataset.optdef&&!x.classList.contains('filled'))),i=vs.indexOf(v);
    if(i>=0&&i<vs.length-1){vs[i+1].focus();return}c._chain=false}}
   v.blur();if(e.key==='Enter'&&!e.repeat)enterCopy(v,c);return}
  const o=e.target&&e.target.classList&&e.target.classList.contains('opt')&&e.target.classList.contains('var')?e.target:null;if(o&&e.key==='Enter'){e.preventDefault();if(!e.repeat)enterCopy(o)}});
 M.addEventListener('paste',e=>{const v=vOf(e);if(!v)return;e.preventDefault();pasteIntoVar(v,(e.clipboardData||window.clipboardData).getData('text'))});
 M.addEventListener('input',e=>{const v=vOf(e);if(v)onVarInput(v,e)})})();
/* Enter inside a variable copies that page (never for Documentation pages or chat copies) */
function enterCopy(v,card){card=card||v.closest('.card');const p=appData.pages.find(x=>x.id===v.dataset.pid);if(!p||!card||isDoc(p.chapterId)||!window.copyHit)return;window.copyHit(p,card)}
/* copy */
async function writeClipboard(t){
 try{if(navigator.clipboard?.writeText&&window.isSecureContext){await navigator.clipboard.writeText(String(t));return true}}catch(e){}
 return fallbackCopy(String(t))}
function fallbackCopy(t){const active=document.activeElement,sel=getSelection(),ranges=[];
 if(sel)for(let i=0;i<sel.rangeCount;i++)ranges.push(sel.getRangeAt(i).cloneRange());
 const field=active&&typeof active.selectionStart==='number'?{start:active.selectionStart,end:active.selectionEnd}:null;
 const a=document.createElement('textarea');a.value=t;a.readOnly=true;a.style.cssText='position:fixed;left:-9999px;top:0';document.body.appendChild(a);a.select();let ok=false;
 try{ok=document.execCommand('copy')===true}catch(e){}finally{a.remove();if(active?.isConnected)active.focus({preventScroll:true});
 if(field)active.setSelectionRange(field.start,field.end);else if(sel&&ranges.every(r=>r.commonAncestorContainer.isConnected)){sel.removeAllRanges();ranges.forEach(r=>sel.addRange(r))}}
 return ok}
async function copyText(t,msg,onSuccess){const ok=await writeClipboard(t);if(ok){if(msg!==false)showToast(msg||'Copied to clipboard.');if(onSuccess)onSuccess()}else showToast('Copy failed. Select the text and use your browser’s Copy command.');return ok}
/* copy / paste whole pages and chapters */
function stripKeys(v){return Array.isArray(v)?v.map(x=>{if(!x||typeof x!=='object'||!('key' in x||'checks' in x))return x;const r={...x};delete r.key;if('checks' in r){const c=cleanChecks(r.checks,true);if(c.length)r.checks=c;else delete r.checks}return r}):v}/* copies lose the keybind and start with every checklist item unticked */
const CLIP_TAG='paano-ba-yan';
// Keep organizational copies separate from the response sent to the system clipboard.
// Memory only: customer/template data is not added to persistent clipboard storage.
let appClipboard=null;
function rid(){return Date.now()+'_'+Math.random().toString(36).slice(2,6)}
function copyPageData(id){const p=appData.pages.find(x=>x.id===id);if(!p)return;
 return copyStructure(Object.assign({app:CLIP_TAG,type:'page',title:p.title,content:p.content,variants:p.variants?stripKeys(JSON.parse(JSON.stringify(p.variants))):null,activeVariant:p.activeVariant||0,w:p.w,h:p.h},widgetProps(p),pageImageProps(p),ckProps(p)))}
async function copyStructure(o){const t=JSON.stringify(o);appClipboard=t;const ok=await writeClipboard(t);
 const hints={page:'Use Paste page or right-click a board.',board:'Use Paste board in the destination chapter.',chapter:'Use Paste chapter beside + Chapter.',book:'Paste to add a new book, or send it by Mail.'};
 if(appClipboard===t)showToast(o.type[0].toUpperCase()+o.type.slice(1)+' copied. '+(ok?'':'Available in this tab. ')+hints[o.type]);return true}
function copyBoardData(id){const c=appData.containers.find(c=>c.id===id);if(!c)return;
 return copyStructure({app:CLIP_TAG,type:'board',ver:1,name:c.name,w:c.w,h:c.h,border:c.border||'',bg:c.bg||'',wbg:c.wbg&&c.wbg.type!=='image'?c.wbg:undefined,
 pages:appData.pages.filter(p=>p.chapterId===c.chapterId&&p.containerId===c.id).map(p=>Object.assign({x:p.x,y:p.y},clipPageProps(p)))})}
function chapterClip(id){const c=appData.chapters.find(x=>x.id===id);if(!c)return null;
 const cons=appData.containers.filter(k=>k.chapterId===id);
 return {app:CLIP_TAG,type:'chapter',ver:2,name:c.name,description:c.description||'',referenceLink:c.referenceLink||'',
  containers:cons.map(k=>({name:k.name,x:k.x,y:k.y,w:k.w,h:k.h,border:k.border||'',bg:k.bg||''})),
  pages:appData.pages.filter(p=>p.chapterId===id).map(p=>Object.assign({title:p.title,content:p.content,variants:p.variants?stripKeys(JSON.parse(JSON.stringify(p.variants))):null,activeVariant:p.activeVariant||0,x:p.x,y:p.y,w:p.w,h:p.h,container:cons.findIndex(k=>k.id===p.containerId)},widgetProps(p),pageImageProps(p),ckProps(p)))}}
function copyChapterData(id){const o=chapterClip(id);if(o)return copyStructure(o)}
function validPageClip(p){return p&&typeof p==='object'&&typeof p.title==='string'&&typeof p.content==='string'&&
 (!p.variants||(Array.isArray(p.variants)&&p.variants.every(v=>v&&typeof v.title==='string'&&typeof v.content==='string')))}
function validChapterClip(c){return c&&typeof c==='object'&&typeof c.name==='string'&&Array.isArray(c.pages)&&c.pages.every(validPageClip)&&
 (!c.containers||(Array.isArray(c.containers)&&c.containers.every(k=>k&&typeof k==='object')))}
function validBoardClip(c){return c&&typeof c==='object'&&typeof c.name==='string'&&Array.isArray(c.pages)&&c.pages.every(validPageClip)}
function clipPageProps(p){const variants=Array.isArray(p.variants)&&p.variants.length?stripKeys(structuredClone(p.variants)):null;
 const activeVariant=variants&&Number.isInteger(p.activeVariant)&&p.activeVariant>=0&&p.activeVariant<variants.length?p.activeVariant:0;
 return Object.assign({title:variants?variants[activeVariant].title:p.title||'Untitled',content:variants?variants[activeVariant].content:p.content||'',variants,activeVariant,
 w:num(p.w)===undefined?undefined:clamp(num(p.w),MIN_PW,MAX_U),h:num(p.h)===undefined?undefined:clamp(num(p.h),MIN_PH,MAX_U)},widgetProps(p),pageImageProps(p),ckProps(p))}
function parseClip(t){try{const o=JSON.parse(t);return o&&o.app===CLIP_TAG&&((o.type==='page'&&validPageClip(o))||(o.type==='board'&&validBoardClip(o))||(o.type==='chapter'&&validChapterClip(o))||(o.type==='book'&&typeof o.name==='string'&&Array.isArray(o.chapters)&&o.chapters.every(validChapterClip)))?o:null}catch(e){return null}}
/* builds one chapter (with its boards and pages) from a copied-chapter object and returns its id */
function addChapterFromClip(o,bookId){
 const nid='c_'+rid();
 appData.chapters.push({id:nid,bookId:bookId,name:String(o.name||'Untitled'),description:String(o.description||''),referenceLink:String(o.referenceLink||'')});
 const v2=o.ver>=2,f=v2?1:1/GRID;/* older copies stored board geometry in pixels */
 const kids=(Array.isArray(o.containers)?o.containers:[]).map(k=>{const n={id:'k_'+rid(),chapterId:nid,name:String(k.name||'Board'),x:num((+k.x||0)*f),y:num((+k.y||0)*f),w:Math.max(MIN_BW,num((+k.w||(v2?DEF_BW:420))*f)||DEF_BW),h:Math.max(MIN_BH,num((+k.h||(v2?DEF_BH:300))*f)||DEF_BH),border:hex(k.border),bg:hex(k.bg),mig:v2?undefined:true};appData.containers.push(n);return n.id});
 (Array.isArray(o.pages)?o.pages:[]).forEach(p=>appData.pages.push(Object.assign({id:'p_'+rid(),chapterId:nid,containerId:kids[p.container]||'',x:num(p.x),y:num(p.y)},clipPageProps(p))));
 return nid}
let pasteKind='auto',pasteDestination=null;
function getPasteTarget(target={}){return {bookId:target.bookId??appData.activeBookId,chapterId:target.chapterId??appData.activeChapterId,containerId:target.containerId||''}}
function describePasteTarget(target){const c=appData.chapters.find(c=>c.id===target.chapterId)||DOC_CHAPS.find(c=>c.id===target.chapterId)||(target.chapterId===TOOLS_ID?TOOLS_CHAP:null),b=appData.books.find(b=>b.id===target.bookId),board=appData.containers.find(c=>c.id===target.containerId);
 return 'Pages → '+(c?c.name:'select a chapter')+(board?' / '+board.name:'')+' · Boards → '+(c?c.name:'select a chapter')+' · Chapters → '+(b?b.name:'select a book')}
function openPasteDialog(kind,target,text=''){pasteKind=kind;pasteDestination=target;$('paste-modal-title').textContent=kind==='auto'?'Paste page, board, chapter or book':'Paste '+kind;
 $('paste-destination').textContent=describePasteTarget(target);$('paste-input').value=text;openModal('paste-modal');setTimeout(()=>$('paste-input').focus(),30)}
async function startPaste(kind='auto',target={},fromSystem=false){closeMenus();const dest=getPasteTarget(target),cached=parseClip(appClipboard);
 if(!fromSystem&&cached&&(kind==='auto'||kind===cached.type))return applyPaste(appClipboard,kind,dest);
 let t=null;try{if(navigator.clipboard?.readText&&window.isSecureContext)t=await navigator.clipboard.readText()}catch(e){}
 if(t!==null&&parseClip(t))return applyPaste(t,kind,dest);
 openPasteDialog(kind,dest,t||'')}
function confirmPaste(){if(applyPaste($('paste-input').value,pasteKind,pasteDestination))closeModal('paste-modal')}
function applyPaste(t,kind='auto',target=getPasteTarget()){const o=parseClip(t);target=target||getPasteTarget();
 if(!o){showToast('Use Copy page, board, chapter or book first. This is not valid template data.');return false}
 if(kind!=='auto'&&o.type!==kind){showToast('This is a '+o.type+'. Choose Paste '+o.type+(o.type==='chapter'?' beside + Chapter.':' in the workspace.'));return false}
 if(o.type==='book'){const bid='b_'+rid();appData.books.push({id:bid,name:o.name||'Imported book'});const ids=o.chapters.map(c=>addChapterFromClip(c,bid));appData.activeBookId=bid;appData.activeChapterId=ids[0]||'';persistLocal();renderAll();showToast('Book pasted.');return true}
 if(!appData.books.some(b=>b.id===target.bookId)){showToast('The destination book no longer exists.');return false}
 if(o.type==='board'){
  const c=appData.chapters.find(c=>c.id===target.chapterId&&c.bookId===target.bookId)||DOC_LIB.find(c=>c.id===target.chapterId);
  if(!c){showToast('Select a workspace or documentation chapter for this board.');return false}
  // Boards are siblings in a chapter; a board target never nests the copied board.
  const board={id:'k_'+rid(),chapterId:c.id,name:o.name||'Board',w:Math.max(num(o.w)||DEF_BW,MIN_BW),h:Math.max(num(o.h)||DEF_BH,MIN_BH),border:hex(o.border),bg:hex(o.bg),...(o.wbg&&typeof o.wbg==='object'&&!Array.isArray(o.wbg)&&o.wbg.type!=='image'?{wbg:o.wbg}:{})};
  const pages=o.pages.map(p=>Object.assign({id:'p_'+rid(),chapterId:c.id,containerId:board.id,x:num(p.x),y:num(p.y)},clipPageProps(p)));
  appData.containers.push(board);appData.pages.push(...pages);appData.activeBookId=target.bookId;appData.activeChapterId=c.id;
  persistLocal();renderAll();revealNode(board.id);showToast('Board pasted into '+c.name+'.');return true}
 if(o.type==='page'){
  const c=appData.chapters.find(c=>c.id===target.chapterId&&c.bookId===target.bookId)||DOC_LIB.find(c=>c.id===target.chapterId)||(target.chapterId===TOOLS_ID?TOOLS_CHAP:null);
  if(!c){showToast('Select a chapter for this page first.');return false}
  if(c.id===TOOLS_ID&&!o.isWidget){showToast('Tools only holds widgets.');return false}
  const board=target.containerId&&appData.containers.find(c=>c.id===target.containerId&&c.chapterId===target.chapterId);
  if(target.containerId&&!board){showToast('The destination board no longer exists.');return false}
  const p=Object.assign({id:'p_'+rid(),chapterId:c.id,containerId:board?board.id:''},clipPageProps(o));appData.pages.push(p);
  appData.activeBookId=target.bookId;appData.activeChapterId=c.id;persistLocal();renderAll();revealNode(p.id);showToast('Page pasted into '+(board?board.name:c.name)+'.');return true}
 const nid=addChapterFromClip(o,target.bookId);appData.activeBookId=target.bookId;appData.activeChapterId=nid;persistLocal();renderAll();showToast('Chapter pasted.');return true}
/* Shared quick actions. Native text selection and input menus remain available. */
function editingTarget(t){return t instanceof Element&&!!t.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"]),.var')}
function contextDestination(t){const board=t.closest('.cbox[data-cid]'),chapter=t.closest('.chip-ch[data-id]'),book=t.closest('.tab[data-id]');
 if(chapter){const c=appData.chapters.find(c=>c.id===chapter.dataset.id);if(c)return getPasteTarget({bookId:c.bookId,chapterId:c.id})}
 if(book)return getPasteTarget({bookId:book.dataset.id,chapterId:''});
 return getPasteTarget({containerId:board?board.dataset.cid:''})}
function resetPageFields(p){const vals=varVals[p.id];if(!vals||!Object.keys(vals).length){showToast('No filled fields to clear.');return}
 const vi=p.activeVariant||0;varVals[p.id]={};if(variantVals[p.id])variantVals[p.id][vi]=varVals[p.id];refreshCard(p.id);
 showUndo('Fields cleared',()=>{if(!appData.pages.some(x=>x.id===p.id))return false;if(p.variants){const vv=variantVals[p.id]||(variantVals[p.id]={});vv[vi]=vals}
 if((p.activeVariant||0)===vi){varVals[p.id]=vals;refreshCard(p.id)}})}
function showContextMenu(t,x,y,keyboard=false){
 const card=t.closest('.card[data-pid]'),board=t.closest('.cbox[data-cid]'),chapter=t.closest('.chip-ch[data-id]'),book=t.closest('.tab[data-id]'),folder=t.closest('.fld-row[data-fid]'),side=!card&&!board&&!chapter&&!book&&!folder&&!!t.closest('.side');
 if(!card&&!board&&!chapter&&!book&&!folder&&!side&&!t.closest('#ws,#ws-empty,.hero,main'))return false;
 if(appData.activeChapterId===DOC_CHATS_ID&&!chapter&&!book&&!folder&&!side)return false;
 closeMenus();let m=$('menu-context');if(!m){m=el('div','menu');m.id='menu-context';m.setAttribute('role','menu');document.body.append(m)}m.innerHTML='';
 const dest=contextDestination(t),trigger=card||board||chapter||folder||book||$('paste-main-btn');m._trigger=trigger;
 const label=text=>{const n=el('div','menu-label');n.textContent=text;m.append(n);m.setAttribute('aria-label',text+' actions')};
 const add=(name,icon,fn,danger=false)=>{const b=el('button','mi'+(danger?' del':''),ic(icon));b.type='button';b.setAttribute('role','menuitem');b.append(document.createTextNode(name));b.onclick=()=>{closeMenus();fn()};m.append(b)};
 const sep=()=>m.append(el('div','menu-sep'));
 if(card){const p=appData.pages.find(p=>p.id===card.dataset.pid);if(!p)return false;label('Page · '+p.title);
  const typed=!p.isWidget&&!!p.content&&scanVars(p.content).some(m=>{const k=getVarKind(m.tok);return k!=='bool'&&!(k==='opt'&&!parseOpts(m.tok).some(x=>x.k))});/* has a variable you can type into */
  if(p.isWidget&&p.widgetType==='formatter'){add('Download as HTML','download',downloadQuoteFormatter);sep()}
  if(p.isWidget&&p.widgetType==='csat'){add('Download Quote Formatter (HTML)','download',downloadToolsBundle);sep()}
  if(p.isWidget&&p.widgetType==='checklist'){add(ckEditing.has(p.id)?'Done editing checklist':'Edit checklist','pen',()=>toggleChecklistEdit(p.id));sep()}
  if(!p.isWidget){add('Edit page','pen',()=>openEditPageModal(p.id));if(typed)add('Clear filled fields','trash',()=>resetPageFields(p));add('Fit height to text','fit',()=>fitPageHeight(p.id));sep()}
  add('Copy page','copy',()=>copyPageData(p.id));add('Duplicate page','dup',()=>duplicatePage(p.id));
  add('Paste external','paste',()=>startPaste('auto',dest,true));
  sep();add('Delete page','trash',()=>deletePage(p.id),true);
 }else if(chapter){const c=appData.chapters.find(c=>c.id===chapter.dataset.id);if(!c)return false;label('Chapter · '+c.name);
  add('Paste page into this chapter','paste',()=>startPaste('page',dest));add('Paste board into this chapter','paste',()=>startPaste('board',dest));add('Copy chapter','copy',()=>copyChapterData(c.id));add('Duplicate chapter','dup',()=>duplicateChapter(c.id));
  add('Edit chapter','pen',()=>openEditChapterModal(c.id));sep();add('Move to folder\u2026','dup',()=>pickFolder(c.id,x,y));if(c.folderId)add('Move to top level','dup',()=>moveChapter(c.id,''));sep();add('Delete chapter','trash',()=>deleteChapter(c.id),true);
 }else if(folder){const f=fById(folder.dataset.fid);if(!f)return false;label('Folder · '+f.name);
  add('New folder inside','plus',()=>newFolder(f.id));add('Rename folder','pen',()=>startFolderRename(f.id));sep();add('Delete folder','trash',()=>deleteFolder(f.id),true);
 }else if(side){label('Sidebar');add('New folder','plus',()=>newFolder(''));add('New chapter','plus',openAddChapterModal);
 }else if(book){const b=appData.books.find(b=>b.id===book.dataset.id);if(!b)return false;label('Book · '+b.name);
  add('Paste chapter into this book','paste',()=>startPaste('chapter',dest));add('Edit book','pen',()=>openEditBookModal(b.id));add('Copy book','copy',()=>copyStructure(bookClip(b.id)));add('Paste as new book','paste',()=>startPaste('book',dest));add('Download book','copy',()=>downloadBook(b.id));
 }else{const c=board&&appData.containers.find(c=>c.id===board.dataset.cid);label(c?'Board · '+c.name:'Workspace');
  add('Paste page here','paste',()=>startPaste('page',dest));
  if(appData.activeChapterId!==TOOLS_ID)add('Paste board into this chapter','paste',()=>startPaste('board',dest));
  if(appData.activeChapterId!==TOOLS_ID)add('Add page here','plus',()=>openAddPageModal(c?c.id:''));
  if(c){add('Copy board','copy',()=>copyBoardData(c.id));add('Edit board','pen',()=>openEditContainerModal(c.id));sep();add('Delete board','trash',()=>deleteContainer(c.id),true)}
 }
 if(!card){sep();add('Paste external','paste',()=>startPaste('auto',dest,true))}
 m.classList.add('show');placeMenu(m,x,y);if(keyboard)m.querySelector('.mi').focus({preventScroll:true});return true}
let lastPT='mouse',heldAt=0;
document.addEventListener('pointerdown',e=>{lastPT=e.pointerType||'mouse'},true);
document.addEventListener('contextmenu',e=>{
 if(lastPT!=='mouse'&&!UIP.hold())return;/* touch long-press menu is switched off in Settings */
 if(e.shiftKey||!document.documentElement.classList.contains('unlocked')||document.querySelector('.ov.open')||editingTarget(e.target)||e.target.closest('a,.menu')||(e.target.closest('.widget-ui')&&!isQuoteCard(e.target))||!getSelection().isCollapsed)return;
 if(showContextMenu(e.target,e.clientX,e.clientY))e.preventDefault()});
/* touch / pen: hold a page, board or the workspace to open the same menu as right-click */
(function(){let t=0,sx=0,sy=0,tgt=null;const stop=()=>{clearTimeout(t);t=0};
 document.addEventListener('pointerdown',e=>{stop();
  if(e.pointerType==='mouse'||!e.isPrimary||!UIP.hold())return;
  const n=e.target;if(!(n instanceof Element))return;
  if(!document.documentElement.classList.contains('unlocked')||document.body.classList.contains('edit')||document.querySelector('.ov.open')||editingTarget(n)||(n.closest('.widget-ui')&&!isQuoteCard(n))||n.closest('a,button,.menu,.grip,.chip-ch,.tab,header'))return;
  if(!n.closest('.card[data-pid],.cbox[data-cid],#ws,#ws-empty'))return;
  sx=e.clientX;sy=e.clientY;tgt=n;
  t=setTimeout(()=>{t=0;if(showContextMenu(tgt,sx,sy)){heldAt=Date.now();getSelection()?.removeAllRanges();try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}}},480)},true);
 document.addEventListener('pointermove',e=>{if(t&&Math.hypot(e.clientX-sx,e.clientY-sy)>10)stop()},true);
 ['pointerup','pointercancel','dragstart'].forEach(ev=>document.addEventListener(ev,stop,true));
 addEventListener('scroll',stop,true);
 document.addEventListener('click',e=>{if(Date.now()-heldAt<700){e.stopPropagation();e.preventDefault()}},true)/* lifting the finger must not tap a menu item or close the menu */
})();
document.addEventListener('keydown',e=>{
 if(e.isComposing||!document.documentElement.classList.contains('unlocked'))return;
 const m=document.querySelector('.menu.show');
 if(m){const buttons=[...m.querySelectorAll('.mi:not(:disabled)')],i=buttons.indexOf(document.activeElement);
  if(['ArrowDown','ArrowUp','Home','End','Escape','Tab'].includes(e.key)){
   if(e.key==='Escape'||e.key==='Tab'){closeMenus();if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();m._trigger?.focus({preventScroll:true})}return}
   e.preventDefault();e.stopImmediatePropagation();const n=e.key==='Home'?0:e.key==='End'?buttons.length-1:i<0?(e.key==='ArrowDown'?0:buttons.length-1):(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;buttons[n]?.focus({preventScroll:true});return}
 }
 if(editingTarget(e.target)||document.querySelector('.ov.open'))return;
 if(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10')){const r=e.target.getBoundingClientRect();if(showContextMenu(e.target,r.left+12,r.top+12,true))e.preventDefault()}
 if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='c'&&getSelection().isCollapsed){const card=e.target.closest('.card[data-pid]'),board=e.target.closest('.cbox[data-cid]');if(card){e.preventDefault();copyPage(card.dataset.pid)}else if(board){e.preventDefault();copyBoardData(board.dataset.cid)}}
 if(e.key==='Delete'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey&&appData.activeChapterId===DOC_CHATS_ID){
  const chBox=$('chats'),isl=$('isl-root');
  if(chBox&&!chBox.hidden&&!(isl&&isl.classList.contains('srch'))){
   const focusedEl=document.activeElement instanceof Element?document.activeElement.closest('.chat[data-id]'):null;
   const targetId=hoveredChatId||(focusedEl&&focusedEl.dataset.id)||lastChatId||(chats.length===1?chats[0].id:'');
   const target=chats.find(c=>c.id===targetId);
   if(target&&(!chatEmpty(target)||target.t0)){e.preventDefault();e.stopPropagation();openingOnce(target,null);clearChat(target)}
  }
 }
},true);
document.addEventListener('paste',e=>{
 if(!document.documentElement.classList.contains('unlocked')||document.querySelector('.ov.open')||editingTarget(e.target)||e.target.closest('.chat'))return;
 const raw=e.clipboardData?.getData('text/plain'),text=parseClip(raw)?raw:appClipboard;
 if(parseClip(text)){e.preventDefault();applyPaste(text,'auto',contextDestination(e.target))}});
/* ---------- page keybinds: hold Ctrl / Alt / Meta (and Shift) and press one or more keys together, e.g. Ctrl + 1 or Alt + C + 1 ---------- */
const KEY_PUNCT={Minus:'-',Equal:'=',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",Backquote:'`',BracketLeft:'[',BracketRight:']',Backslash:'\\',Space:'Space'};
const KEY_RESERVED=['Ctrl+C','Ctrl+V','Ctrl+X','Ctrl+A','Ctrl+Z','Ctrl+Y','Ctrl+S'];
const KEY_HINT='Click the box, then hold Ctrl, Alt or Meta and press your keys together (for example Ctrl + 1, or Alt + C + 1). Pressing the same keys anywhere in the app copies this page (or the variant you are editing, if there are several). Backspace clears it.';
let editKey='',heldK=[],keyT=0;/* heldK = the non-modifier keys that are down right now, in the order they were pressed */
function keyName(e){const c=e.code||'';
 if(/^Digit\d$/.test(c))return c.slice(5);if(/^Numpad\d$/.test(c))return c.slice(6);if(/^Key[A-Z]$/.test(c))return c.slice(3);
 if(/^F([1-9]|1[0-2])$/.test(c)||/^(Arrow(Up|Down|Left|Right)|Home|End|PageUp|PageDown|Insert)$/.test(c))return c;
 return KEY_PUNCT[c]||''}
const isMod=e=>['Control','Alt','Shift','Meta'].includes(e.key);
function comboOf(e){const keys=heldK.map(x=>x.n);if(!keys.length)return '';
 if(!(e.ctrlKey||e.altKey||e.metaKey)&&!(keys.length===1&&/^F\d/.test(keys[0])))return '';
 const m=[];if(e.ctrlKey)m.push('Ctrl');if(e.altKey)m.push('Alt');if(e.shiftKey)m.push('Shift');if(e.metaKey)m.push('Meta');
 const r=m.concat(keys).join('+');return KEY_RESERVED.includes(r)?'':r}
const canon=k=>String(k||'').split('+').sort().join('+');/* the order you press the keys in does not matter */
const subset=(a,b)=>{const t=b.split('+');return a.split('+').every(x=>t.includes(x))};
addEventListener('keydown',e=>{const n=keyName(e);if(!n)return;
 if(!(e.ctrlKey||e.altKey||e.metaKey)&&!/^F\d/.test(n)){heldK.length=0;return}
 if(e.repeat)return;if(!heldK.some(x=>x.c===e.code))heldK.push({c:e.code,n})},true);
addEventListener('keyup',e=>{const i=heldK.findIndex(x=>x.c===e.code);if(i>-1)heldK.splice(i,1)},true);
addEventListener('blur',()=>{heldK.length=0});
document.addEventListener('visibilitychange',()=>{heldK.length=0});
function paintKey(){$('page-key-input').value=editKey?editKey.split('+').join(' + '):'';$('page-key-clear').hidden=!editKey}
$('page-key-input').addEventListener('keydown',e=>{if(e.key==='Tab'||e.key==='Escape')return;e.preventDefault();e.stopPropagation();
 if(e.key==='Backspace'||e.key==='Delete'){editKey='';paintKey();$('page-key-hint').textContent=KEY_HINT;return}
 if(isMod(e))return;
 const c=comboOf(e);/* every key still held counts, so Alt, then C, then 1 records Alt + C + 1. Letting go of everything starts a fresh one */
 if(!c){$('page-key-hint').textContent='That combination cannot be used. Hold Ctrl, Alt or Meta while pressing a letter, number or other key (Ctrl + C, V, X, A, Z, Y and S are reserved).';return}
 editKey=c;paintKey();$('page-key-hint').textContent=KEY_HINT});
$('page-key-clear').onclick=()=>{editKey='';paintKey();$('page-key-hint').textContent=KEY_HINT};
document.addEventListener('keydown',e=>{
 if(e.repeat)return;clearTimeout(keyT);
 if(isMod(e)||e.isComposing||!document.documentElement.classList.contains('unlocked')||document.querySelector('.ov.open')||editingTarget(e.target))return;
 const c=comboOf(e);if(!c)return;
 {const nk=(appData.settings||{}).newChatKey;if(nk&&canon(nk)===canon(c))return}/* the New chat keybind wins over a page that uses the same keys */
 const cn=canon(c),all=[];
 appData.pages.forEach(p=>{if(p.isWidget)return;if(p.variants&&p.variants.length)p.variants.forEach((v,i)=>{if(v&&v.key)all.push({p,vi:i,key:v.key})});else if(p.key)all.push({p,vi:0,key:p.key})});
 const hits=all.filter(b=>canon(b.key)===cn);if(!hits.length)return;
 const longer=all.some(b=>canon(b.key)!==cn&&subset(cn,canon(b.key)));/* e.g. Alt + C is also the start of Alt + C + 1 */
 const ab=appData.activeBookId,inBook=p=>{const x=appData.chapters.find(k=>k.id===p.chapterId);return !!x&&x.bookId===ab};
 const b=hits.find(x=>x.p.chapterId===appData.activeChapterId)||hits.find(x=>inBook(x.p))||hits[0];/* the open chapter wins, then the open book, then any book */
 e.preventDefault();e.stopPropagation();
 if(longer)keyT=setTimeout(()=>copyKeyHit(b.p,b.vi),300);else copyKeyHit(b.p,b.vi)},true);
/* copies the variant a keybind belongs to. A variant that is not on show is copied with its own filled-in values, and the card is left as it is */
function copyKeyHit(p,vi){const n=p.variants&&p.variants.length?p.variants.length:0,act=n&&Number.isInteger(p.activeVariant)&&p.activeVariant>=0&&p.activeVariant<n?p.activeVariant:0;
 if(!n||vi===act)return copyPage(p.id);const v=p.variants[vi];if(!v)return;
 const prev=varVals[p.id];varVals[p.id]=(variantVals[p.id]||{})[vi]||{};
 try{return window.copyHit({id:p.id,title:v.title,content:v.content})}finally{if(prev===undefined)delete varVals[p.id];else varVals[p.id]=prev}}
/* ---------- New chat keybind (Settings > General): starts a new chat and copies the opening spiel, same as the + under the island ---------- */
function pageKeyList(){const a=[];appData.pages.forEach(p=>{if(p.isWidget)return;if(p.variants&&p.variants.length)p.variants.forEach(v=>{if(v&&v.key)a.push(v.key)});else if(p.key)a.push(p.key)});return a}
(function(){const inp=$('newchat-key-input'),clr=$('newchat-key-clear'),hint=$('newchat-key-hint');if(!inp)return;
 const H='Click the box, then hold Ctrl, Alt or Meta and press your keys together (for example Alt + N, or Ctrl + Alt + N). Pressing them anywhere in the app starts a new chat and copies your opening spiel. Backspace clears it. Browsers keep Ctrl + N, T and W for themselves, so pick something else.';
 const paint=()=>{const k=(typeof appData==='object'&&appData&&appData.settings&&appData.settings.newChatKey)||'';inp.value=k?k.split('+').join(' + '):'';clr.hidden=!k;hint.textContent=H};
 window.paintNewChatKey=paint;
 const set=v=>{if(v)appData.settings.newChatKey=v;else delete appData.settings.newChatKey;persistLocal();paint()};
 inp.addEventListener('keydown',e=>{if(e.key==='Tab'||e.key==='Escape')return;e.preventDefault();e.stopPropagation();
  if(e.key==='Backspace'||e.key==='Delete'){set('');return}
  if(isMod(e))return;
  const c=comboOf(e);
  if(!c){hint.textContent='That combination cannot be used. Hold Ctrl, Alt or Meta while pressing a letter, number or other key (Ctrl + C, V, X, A, Z, Y and S are reserved).';return}
  set(c);if(pageKeyList().some(k=>canon(k)===canon(c)))hint.textContent='Saved. A page uses the same keys, so this keybind takes priority over it.'});
 clr.onclick=()=>set('');
 document.addEventListener('keydown',e=>{
  if(e.repeat||isMod(e)||e.isComposing||!document.documentElement.classList.contains('unlocked')||document.querySelector('.ov.open'))return;
  const k=(appData.settings||{}).newChatKey;if(!k)return;
  const r=$('isl-root');if(r&&r.classList.contains('srch'))return;/* not while the global search is open */
  const c=comboOf(e);if(!c||canon(c)!==canon(k))return;
  e.preventDefault();e.stopPropagation();clearTimeout(keyT);
  const longer=pageKeyList().some(x=>canon(x)!==canon(k)&&subset(canon(k),canon(x)));/* e.g. Alt + C is also the start of Alt + C + 1 */
  if(longer)keyT=setTimeout(()=>pillNewChat(null),300);else pillNewChat(null)},true);
 paint()})();
/* ---------- Navigation keybinds (Settings > General): Workspace / Tools / Documentation ---------- */
(function(){
 const DEF={ws:'1',tools:'2',docs:'3'},NAME={ws:'Workspace',tools:'Tools',docs:'Documentation'},ids=Object.keys(DEF),hint=$('nav-key-hint');if(!hint)return;
 const H='Click a box, then press the key you want (or hold Ctrl, Alt or Meta with it). Backspace turns that shortcut off. Plain keys only work when you are not typing in a box.';
 const get=k=>{const n=(typeof appData==='object'&&appData&&appData.settings&&appData.settings.navKeys)||{};return k in n?String(n[k]||''):DEF[k]};
 const paint=()=>{if(typeof appData!=='object'||!appData)return;ids.forEach(k=>{const v=get(k);$('nav-key-'+k).value=v?v.split('+').join(' + '):''});hint.textContent=H};
 window.paintNavKeys=paint;
 const set=(k,v)=>{appData.settings.navKeys=Object.assign({},appData.settings.navKeys||{},{[k]:v});persistLocal();paint()};
 ids.forEach(k=>$('nav-key-'+k).addEventListener('keydown',e=>{if(e.key==='Tab'||e.key==='Escape')return;e.preventDefault();e.stopPropagation();
  if(e.key==='Backspace'||e.key==='Delete'){set(k,'');return}
  if(isMod(e))return;
  let c='';if(e.ctrlKey||e.altKey||e.metaKey)c=comboOf(e);else if(!e.shiftKey){c=keyName(e);if(c==='Space'||c==='/')c=''}
  if(!c){hint.textContent='That key cannot be used. Press a letter, number or other key by itself, or hold Ctrl, Alt or Meta with it ("/" opens search).';return}
  const o=ids.find(x=>x!==k&&get(x)&&canon(get(x))===canon(c));
  if(o){hint.textContent='Already used by '+NAME[o]+'. Change or clear that one first.';return}
  set(k,c)}));
 $('nav-key-reset').onclick=()=>{delete appData.settings.navKeys;persistLocal();paint()};
 document.addEventListener('keydown',e=>{
  if(e.repeat||isMod(e)||e.isComposing||ps||!document.documentElement.classList.contains('unlocked')||document.querySelector('.ov.open')||editingTarget(e.target))return;
  const r=$('isl-root');if(r&&r.classList.contains('srch'))return;
  let c='';if(e.ctrlKey||e.altKey||e.metaKey)c=comboOf(e);else if(!e.shiftKey)c=keyName(e);
  if(!c)return;
  const k=ids.find(x=>get(x)&&canon(get(x))===canon(c));if(!k)return;
  e.preventDefault();e.stopPropagation();
  if(k==='ws')closeTools();else if(k==='tools')openTools();else if(!isDoc(appData.activeChapterId))openDocs()},true);
 paint()})();
/* save */
function generateUpdatedHtmlString(overrideData){const c=document.documentElement.cloneNode(true);if(window.lockClean)window.lockClean(c);/* strip transient UI so the saved file reopens clean */
 c.querySelectorAll('.ov.open').forEach(o=>o.classList.remove('open'));c.querySelectorAll('.menu.show').forEach(m=>m.classList.remove('show'));
 // Unwrap dynamic #wb-pill / #wb-wins wrappers before stripping injected add-on nodes so saved HTML never duplicates controls
 const pill=c.querySelector('#wb-pill');
 if(pill&&pill.parentElement){const ph=pill.parentElement;const sr=ph.querySelector('#ph-search');const h2=pill.querySelector('h2');if(h2){const wins=h2.querySelector('#wb-wins');if(wins){while(wins.firstChild)h2.insertBefore(wins.firstChild,wins);wins.remove()}if(sr)h2.prepend(sr)}while(pill.firstChild)ph.insertBefore(pill.firstChild,pill);pill.remove()}
 c.querySelectorAll('[data-wb-injected],.ghost,.copy-pop,#menu-context,#menu-wbx,#img-lightbox,.wb-view,.wb-cellcard').forEach(n=>n.remove());
 c.querySelector('body').classList.remove('edit','dragging-page','rszing');c.querySelector('body').removeAttribute('style');
 c.classList.remove('lite','flat-isl');['data-wbp','data-wba'].forEach(a=>c.removeAttribute(a));
 ['books','chs','wsc','hacts','chats','isl-fx','isl-chats','thwheel'].forEach(i=>{const n=c.querySelector('#'+i);if(n)n.innerHTML=''});
 ['page-image-preview','page-image-library','page-image-status'].forEach(id=>c.querySelector('#'+id)?.replaceChildren());
 const sz=c.querySelector('#szbadge');if(sz){sz.style.cssText='display:none';sz.textContent=''}
 const t=c.querySelector('#toast');if(t){t.className='';t.textContent=''}
 const payload=overrideData!==undefined?overrideData:appData;
 return '<!DOCTYPE html>\n'+c.outerHTML.replace(/\/\*DATA_START\*\/[\s\S]*?\/\*DATA_END\*\//,()=>'/*DATA_START*/'+JSON.stringify(payload,null,2).replace(/</g,'\\u003c')+'/*DATA_END*/')}
async function saveDirectToFile(){const h=generateUpdatedHtmlString(),fn=fileName()+'.html';
 try{if('showSaveFilePicker' in window){if(!fileHandle||handleName!==fn){fileHandle=await showSaveFilePicker({suggestedName:fn,types:[{description:'HTML File',accept:{'text/html':['.html']}}]});handleName=fn}
  const w=await fileHandle.createWritable();await w.write(h);await w.close();showToast('Saved to file.')}else exportUpdatedHtmlFile()}
 catch(e){if(e.name!=='AbortError')exportUpdatedHtmlFile()}}
function exportUpdatedHtmlFile(){const u=URL.createObjectURL(new Blob([generateUpdatedHtmlString()],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=fileName()+'.html';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);showToast('Downloaded updated file.')}
/* ---------- Documentation: stand-alone download ---------- */
/* The stand-alone file has its own layout: categories (Notations, What Ifs) that hold sections (General, Billing...).
   The app's boards are mapped onto those sections by name. A board with a name that is not listed keeps its own section, so nothing is lost. */
const DOC_MAP={
 'Notations':{secs:['General','Billing','Endorsements','Account'],
  map:{'common':'General','make a payment/payment extension':'Billing','autopay - ezp enrollment/rcc':'Billing','reinstatement':'Billing','address - mailing/all':'Endorsements','account endorsements':'Endorsements','driver & occupant - add/remove':'Endorsements','vehicle - add/remove/update/suspend/restore':'Endorsements','wsr - agent change/refund/mileage':'Account'},
  loose:{'escalation':'General','discount applied':'Endorsements'}},
 'What if':{name:'What Ifs',secs:['Endorsements','Coverages'],
  map:{'vehicle':'Endorsements','driver / occupant':'Endorsements','address':'Endorsements','coverage':'Coverages'},loose:{}}};
function docBundle(){const slug=t=>String(t).toLowerCase().replace(/[^a-z0-9]+/g,'-');
 return{chapters:DOC_LIB.map(lc=>{const cfg=DOC_MAP[lc.name]||{secs:[],map:{},loose:{}},bs=appData.containers.filter(k=>k.chapterId===lc.id),sid=n=>lc.id+':'+slug(n),
  boards=cfg.secs.map(n=>({id:sid(n),name:n,border:'',bg:''})),to={};
  bs.forEach(k=>{const low=String(k.name).trim().toLowerCase(),m=cfg.map[low]||cfg.secs.find(n=>n.toLowerCase()===low);
   if(m)to[k.id]=sid(m);else{to[k.id]=k.id;boards.push({id:k.id,name:k.name,border:k.border||'',bg:k.bg||''})}});
  return{id:lc.id,name:cfg.name||lc.name,desc:lc.description||'',boards,
   pages:appData.pages.filter(p=>p.chapterId===lc.id&&!p.isWidget).map(p=>{const v=p.variants&&p.variants.length?p.variants.map(x=>({title:String(x.title||''),content:String(x.content||'')})):null,av=v?(Number.isInteger(p.activeVariant)&&p.activeVariant>=0&&p.activeVariant<v.length?p.activeVariant:0):0,
    title=v?v[av].title:String(p.title||''),lm=cfg.loose[title.trim().toLowerCase()];
    return{id:p.id,board:to[p.containerId]||(lm?sid(lm):''),title,content:v?v[av].content:String(p.content||''),variants:v,av}})}})}}
function docSig(){const s=JSON.stringify(DOC_LIB.map(lc=>[lc.name,appData.containers.filter(k=>k.chapterId===lc.id).map(k=>[k.id,k.name,k.border||'',k.bg||'']),
  appData.pages.filter(p=>p.chapterId===lc.id&&!p.isWidget).map(p=>[p.id,p.containerId||'',p.variants&&p.variants.length?p.variants.map(v=>[v.title,v.content]):[p.title,p.content]])]));/* variant switching and moving things around do not count as changes */
 let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)+'.'+s.length}
function downloadDocsHtml(){let html;try{html=docsStandaloneHtml()}catch(e){console.error(e);showToast('Could not build the Documentation file.');return}
 const u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');
 a.href=u;a.download='documentation.html';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
 showToast('Documentation downloaded.')}
const DS_CSS=String.raw`html,body{height:100%}
body{display:flex;flex-direction:column;overflow:hidden}
[hidden]{display:none!important}
.dsa-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 20px;background:var(--bar);box-shadow:0 2px 0 var(--line);flex:none}
.dsa-h h1{font-size:20px;font-weight:400;white-space:nowrap}
.dsa-h .stabs{padding:0;flex:1;min-width:0}
.dsa-m{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden;padding:12px 20px 16px}
#chats{flex:1 1 0;min-height:0;height:auto;margin-top:0;overflow-y:auto}
.cp{color:var(--txt)}
.cp-c{font-size:var(--ds-fs,14.5px)}
#tpl{flex:1;min-height:0;display:grid;grid-template-columns:250px 1fr;gap:16px}
#tpl-side,#tpl-main{min-height:0;overflow-y:auto;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
#tpl-side{display:flex;flex-direction:column;gap:6px;padding-right:6px}
#tpl-q{height:38px;border-radius:999px;padding:0 16px;flex:none}
#tpl-nav{display:flex;flex-direction:column;gap:2px}
.sd-g{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);padding:14px 8px 4px}
.sd-i{display:flex;justify-content:space-between;gap:8px;padding:7px 12px;border-radius:10px;text-align:left;font-size:13.5px}
.sd-i:hover{background:var(--surf)}.sd-i.on{background:var(--pc);color:var(--on-pc);font-weight:600}
.sd-i i{font-style:normal;opacity:.6;font-size:12px}
.sd-i span{min-width:0;overflow-wrap:anywhere}.sd-i i{flex:none}
.tl-h{display:flex;align-items:center;gap:10px;margin-bottom:8px}
.tl-h h2{flex:1;font-size:18px;font-weight:500}.tl-h small{color:var(--mut)}
.tl-s{font-size:12.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--mut);margin:18px 0 8px}
.tl{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px;align-items:start}
@media(max-width:700px){#tpl{grid-template-columns:1fr;grid-template-rows:200px 1fr}}
.sd-gh{display:flex;align-items:center;gap:2px;margin-top:12px}
.sd-gt{flex:1;min-width:0;display:flex;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:10px;text-align:left;font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.sd-gt:hover{background:var(--surf)}.sd-gt.on{background:var(--pc);color:var(--on-pc)}
.sd-gt i{font-style:normal;opacity:.65;font-weight:500}
.sd-gh .ib{opacity:.55}.sd-gh:hover .ib,.sd-gh .ib:focus-visible{opacity:1}
.sd-r{display:flex;align-items:center;gap:2px}
.sd-r .sd-i{flex:1;min-width:0;margin-left:10px}
.sd-e{opacity:0}.sd-r:hover .sd-e,.sd-r:focus-within .sd-e{opacity:1}
@media(hover:none){.sd-e,.sd-gh .ib{opacity:.7}}
.tl-h .btn{flex:none}
.tsel{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.tsel select{width:100%;height:42px;border-radius:14px;border:1px solid var(--line);background:var(--surf);color:var(--txt);padding:0 12px;outline:none;font-size:14px}
.tsel select:focus{border-color:var(--p)}
.snapsw .lbl{display:inline!important}`;
const DS_BODY=String.raw`<header class="dsa-h"><h1>Documentation</h1><button type="button" class="ib help-btn" id="help-btn" style="background:var(--pc);color:var(--on-pc)" title="How this works" aria-label="Help">?</button><div class="stabs" id="nav" role="tablist"></div>
<span class="chapter-zoom" id="zm" role="group" aria-label="Zoom"><button type="button" class="ib" id="zm-out" title="Zoom out" aria-label="Zoom out">−</button><button type="button" class="btn xs out" id="zm-pct" title="Reset zoom to 100%">100%</button><button type="button" class="ib" id="zm-in" title="Zoom in" aria-label="Zoom in">+</button></span>
<button type="button" class="ib tone" id="undo-chat" disabled title="No cleared chats to restore" aria-label="Undo: restore the last cleared chat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg></button>
<button type="button" class="btn tone sm" id="save-file" title="Save your template edits into this HTML file (Ctrl + S)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg><span>Save changes</span></button>
<button type="button" class="ib tone" id="set-btn" title="Settings" aria-label="Settings"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></svg></button>
<button type="button" class="btn fill sm" id="add-chat">+ Chat</button></header>
<main class="dsa-m"><div id="chats"></div><div id="tpl" hidden><aside id="tpl-side"><input type="text" id="tpl-q" placeholder="Search all templates" autocomplete="off" spellcheck="false" aria-label="Search templates"><div id="tpl-nav"></div></aside><section id="tpl-main"></section></div></main>
<div class="ov" id="set-modal"><div class="modal">
 <div class="mh"><span>Settings</span></div>
 <div class="mb">
  <section class="sec"><label>Appearance</label><div class="seg" id="set-mode"></div></section>
  <section class="sec"><label>Accent color</label><div class="sw" id="set-sw"></div></section>
  <section class="sec"><label for="set-fs">Template text size</label><div style="display:flex;align-items:center;gap:10px"><input type="range" id="set-fs" min="12" max="20" step="1" style="flex:1;accent-color:var(--p)"><span id="set-fsv" class="hint" style="margin:0"></span></div></section>
  <section class="sec"><label for="set-zoom">Zoom</label><div style="display:flex;align-items:center;gap:10px"><input type="range" id="set-zoom" min="50" max="150" step="5" style="flex:1;accent-color:var(--p)"><span id="set-zoomv" class="hint" style="margin:0"></span></div></section>
  <section class="sec"><label>Empty variables when copying</label><div class="seg" style="flex-direction:column;align-items:flex-start;gap:6px"><button type="button" class="snapsw" id="set-na" role="switch" aria-checked="false"><span class="tr"></span><span class="lbl">N/A</span></button><p class="hint" style="margin:0 0 8px">In Documentation, a variable left empty is copied as N/A ("Name: XXX" becomes "Name: N/A"), and empty bubbles show a faded N/A.</p><button type="button" class="snapsw on" id="set-bl" role="switch" aria-checked="true"><span class="tr"></span><span class="lbl">Blank</span></button><p class="hint" style="margin:0">A variable left empty is copied as blank spaces ("Name: XXX" becomes "Name:     ").</p></div></section>
  <section class="sec"><label for="set-key">Keybind: new chat</label><input type="text" id="set-key" readonly placeholder="Click here, then press your keys (e.g. Alt + N)" autocomplete="off"><div class="seg" style="margin-top:8px"><button class="btn out sm" type="button" id="set-key-clear" hidden>Clear</button></div><p class="hint" id="set-key-hint"></p></section>
  <section class="sec"><label>Copy when clearing or closing a chat</label><div class="seg"><button type="button" class="snapsw" id="set-cc" role="switch" aria-checked="false"><span class="tr"></span><span class="lbl">Copy this message</span></button></div><textarea id="set-cc-text" placeholder="The message to copy" spellcheck="false" aria-label="Message to copy when clearing or closing a chat" style="margin-top:10px"></textarea><div class="seg" style="margin-top:8px"><button class="btn out sm" type="button" id="set-cc-reset">Use the opening message</button></div><p class="hint">Copied the first time you clear or close a chat that has something in it. The opening message starts with your name left blank: type it between "My name is" and the comma, or write anything you like.</p></section>
  <section class="sec"><label>Copy when opening a new chat</label><div class="seg"><button type="button" class="snapsw" id="set-nc" role="switch" aria-checked="false"><span class="tr"></span><span class="lbl">Copy this message</span></button></div><textarea id="set-nc-text" placeholder="The message to copy" spellcheck="false" aria-label="Message to copy when a new chat is opened" style="margin-top:10px"></textarea><div class="seg" style="margin-top:8px"><button class="btn out sm" type="button" id="set-nc-reset">Use the opening message</button></div><p class="hint">Copied every time a new chat opens, from the new chat keybind or + Chat. It is separate from the message above, so each can say something different. Nothing is copied when all 3 chats are already open.</p></section>
 </div>
 <div class="mf"><button class="btn out" type="button" id="set-reset" style="margin-right:auto">Reset</button><button class="btn tone" type="button" id="set-close">Close</button></div>
</div></div>
<div class="ov" id="help-modal"><div class="modal">
 <div class="mh"><span>How Documentation works</span></div>
 <div class="mb hlp">
  <details open><summary>Chats</summary><p>Up to 3 customers at once. Type the customer name (it fills every Name field), search a template in that chat, and click a result to add it. Fill the variables, then press Copy (or double-click the template). Each chat has its own scratch pad. Clearing or closing a chat can be restored with Undo.</p></details>
  <details><summary>Templates</summary><p>The left list is split into <b>categories</b> (like Notations and What Ifs) and each category into <b>sections</b> (like Billing or Endorsements). Click a category name to see everything in it, or a section to see just that one. Search everything at the top. <b>Add to chat</b> puts a copy into a chat, so the original is never changed. The pencil on a template edits it, and there you can also move it to another category or section.</p><p>Use the <b>+</b> next to a category to add a section, the pencil to rename or delete it, and <b>+ Category</b> at the bottom of the list to add a new category. Deleting a section keeps its templates (they move to Other); deleting a category deletes its templates.</p></details>
  <details><summary>Variables</summary><ul><li><b>XXX</b> text, <b>XX/XX/XXXX</b> date, <b>$XXX</b> amount, <b>XXX/NA</b> always N/A when empty (Shift + click XXX in the editor), <b>[Yes]</b>/<b>[No]</b> toggle, <b>[A|B]</b> choices.</li><li><kbd>Enter</kbd> inside one leaves it.</li><li>Type <b>XXX(14)</b> to set a bubble's width.</li></ul></details>
  <details><summary>Saving</summary><p>Template edits are kept in this browser. <b>Save changes</b> (or <kbd>Ctrl</kbd>+<kbd>S</kbd>) writes them into the HTML file itself. Chats are kept per tab and are cleared when the tab closes.</p></details>
  <details><summary>Settings</summary><p>The gear sets Light / Dark / Black or Match app, accent color, text size, a keybind that opens a new chat from anywhere (hold Ctrl, Alt or Meta with almost any key, including Space and the tilde key), an optional message copied every time a new chat opens, and another one copied the first time you clear or close a chat.</p></details>
 </div>
 <div class="mf"><button class="btn tone" type="button" onclick="closeModal('help-modal')">Close</button></div>
</div></div>
<div class="ov" id="page-modal"><div class="modal">
 <div class="mh"><span id="page-modal-title">Edit template</span></div>
 <div class="mb">
  <div class="vbar" style="background:var(--surf);padding:8px 12px;border-radius:12px;margin-bottom:16px;border:1px solid var(--line);display:flex;align-items:center;flex-wrap:wrap;gap:6px">
   <span class="vl" style="margin-right:auto;font-weight:600">Insert Variable:</span>
   <button type="button" class="btn xs tone" data-v="XXX" title="Fill in anything. Shift + click for XXX/NA (always copies as N/A when empty)">XXX</button>
   <button type="button" class="btn xs tone" data-v="DATE" title="Date format">DATE</button>
   <button type="button" class="btn xs tone" data-v="AMT" title="Dollar amount">AMT</button>
   <button type="button" class="btn xs tone" data-v="FMT" title="Formatted Number (e.g. Account)">[00 0000]</button>
   <button type="button" class="btn xs tone" data-v="YN" title="Yes/No toggle. Hold Shift while clicking to insert [No] instead of [Yes]">Y/N</button>
  </div>
  <div style="display:flex;flex-direction:column;gap:16px">
   <div class="tsel"><div><label for="tpl-cat">Category</label><select id="tpl-cat"></select></div><div><label for="tpl-sec">Section</label><select id="tpl-sec"></select></div></div>
   <div><label for="page-title-input">Title</label><input type="text" id="page-title-input" placeholder="e.g. Coverage - Renters/Homes"></div>
   <div><label for="page-content-input">Content</label><textarea id="page-content-input" placeholder="Type or paste your text here..." style="min-height:90px"></textarea>
   <p class="hint" style="margin-top:8px">Y/N adds a Yes/No toggle. Shift + click XXX for XXX/NA. Type XXX(14) to set a bubble's width in Documentation. Type [Opt1|Opt2] for options.</p></div>
  </div>
 </div>
 <div id="vtabs"><div id="vt-scroll" role="tablist" aria-label="Template variants"></div><button type="button" class="ib sm vt-del" id="vt-del" title="Delete this variant" hidden></button></div>
 <div class="mf"><button class="btn out danger" id="tpl-del" type="button" style="margin-right:auto" hidden>Delete</button><button class="btn out" id="tpl-cancel" type="button">Cancel</button><button class="btn fill" id="tpl-save" type="button">Save</button></div>
</div></div>
<div class="ov" id="cat-modal"><div class="modal" style="max-width:440px">
 <div class="mh"><span id="cat-title">Add category</span></div>
 <div class="mb"><div><label for="cat-name">Name</label><input type="text" id="cat-name" maxlength="40" autocomplete="off"></div><p class="hint" id="cat-hint" style="margin:0"></p></div>
 <div class="mf"><button class="btn out danger" id="cat-del" type="button" style="margin-right:auto" hidden>Delete</button><button class="btn out" id="cat-cancel" type="button">Cancel</button><button class="btn fill" id="cat-save" type="button">Save</button></div>
</div></div>
<div id="toast" role="status"></div><div id="undo" role="status" aria-live="polite"></div>`;
const DS_JS=String.raw`var EMBED=/*EMBED_START*/null/*EMBED_END*/;
var DEFNA=!!(EMBED&&EMBED.copyFill==='na');
function unfilledText(k){return SET.na?'N/A':k==='date'?'  -  -    ':'    '}
var D=null,view='chats',vs=[],vcur=0,editCtx=null,activeEditor=null,delArm=0,shown={};
var CHAT_MAX=3,chats=[],chatUI={},_ct=0,lastChatId='',chatTrash=[];
var SKEY='ataraxia_docs_standalone',CKEY='ataraxia_docs_chats',TKEY='ataraxia_docs_chat_trash';
var varVals={},_undo=[],_undoT=0;
var NAME_LBL=/^\s*(?:customer[\u2019']?s?\s+name|name)\s*:\s*$/i;
var CHAT_FIELDS={name:{re:NAME_LBL,toks:['XXX','XXX/NA']},prem:{re:/^\s*updated\s+premium\s*:\s*$/i,toks:['$XXX']}};
var CHAT_X='<svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>';
function $(i){return document.getElementById(i)}
function rid(){return Date.now()+'_'+Math.random().toString(36).slice(2,6)}
document.addEventListener('focusin',function(e){var t=e.target;if(t&&(t.tagName==='TEXTAREA'||t.type==='text'))activeEditor=t});
/* ---- data (the templates). A fresh download replaces edits made inside an older copy ---- */
function loadD(){var s=null;try{s=JSON.parse(localStorage.getItem(SKEY)||'null')}catch(e){}
 D=(s&&s.sig===EMBED.sig&&s.data&&Array.isArray(s.data.chapters))?s.data:JSON.parse(JSON.stringify(EMBED.data))}
function saveD(){try{localStorage.setItem(SKEY,JSON.stringify({sig:EMBED.sig,data:D}))}catch(e){showToast('Could not save your edits in this browser.')}}
function findTpl(id){for(var c=0;c<D.chapters.length;c++){var ps=D.chapters[c].pages;for(var i=0;i<ps.length;i++)if(ps[i].id===id)return{ch:D.chapters[c],p:ps[i],ci:c}}return null}
function docIndex(){var out=[];D.chapters.forEach(function(ch,ci){var bn={};ch.boards.forEach(function(b){bn[b.id]=b.name});
 ch.pages.forEach(function(p){var board=bn[p.board]||'',vl=p.variants&&p.variants.length?p.variants.map(function(v,i){return{vi:i,title:v.title}}):[{vi:0,title:p.title}];
  vl.forEach(function(v){out.push({page:p,vi:v.vi,title:v.title,board:board,chap:ch.name,ci:ci,hay:(v.title+' '+board+' '+ch.name).toLowerCase(),th:v.title.toLowerCase()})})})});return out}
function docSearch(q){var t=q.toLowerCase().split(/\s+/).filter(Boolean);if(!t.length)return[];
 return docIndex().filter(function(e){return t.every(function(w){return e.hay.indexOf(w)>-1})}).map(function(e){return{e:e,s:t.filter(function(w){return e.th.indexOf(w)>-1}).length}}).sort(function(a,b){return b.s-a.s||a.e.ci-b.e.ci}).map(function(x){return x.e})}
/* ---- chats (kept in this tab only, like in the app) ---- */
function chatSave(){clearTimeout(_ct);try{sessionStorage.setItem(CKEY,JSON.stringify(chats))}catch(e){}}
function chatSaveSoon(){clearTimeout(_ct);_ct=setTimeout(chatSave,300)}
function chatRestore(){var s=null;try{s=JSON.parse(sessionStorage.getItem(CKEY)||'null')}catch(e){}
 chats=(Array.isArray(s)?s:[]).slice(0,CHAT_MAX).filter(function(c){return c&&typeof c==='object'}).map(function(c){return{id:String(c.id||'c'+rid()),name:String(c.name||''),policy:'',eff:'',prem:String(c.prem||''),noted:!!c.noted,note:String(c.note||''),padMin:c.padMin===undefined?true:!!c.padMin,opened:!!c.opened,
  pages:(Array.isArray(c.pages)?c.pages:[]).filter(function(p){return p&&typeof p.content==='string'}).map(function(p){return{id:String(p.id||'cp_'+rid()),src:p.src||'',title:String(p.title||''),content:p.content,variants:Array.isArray(p.variants)&&p.variants.length?p.variants:null,activeVariant:+p.activeVariant||0,vv:p.vv&&typeof p.vv==='object'?p.vv:{}}})}});
 chats.forEach(function(c){c.pages.forEach(function(p){var a=p.activeVariant||0;varVals[p.id]=p.vv[a]||(p.vv[a]={})})})}
function chatEmpty(c){return!c.name&&!c.policy&&!c.eff&&!c.prem&&!c.note&&!c.pages.length}
function chatOpenPage(chat,e){var s=e.page,vi=e.vi,v=s.variants&&s.variants.length?JSON.parse(JSON.stringify(s.variants)):null;
 var p={id:'cp_'+rid(),src:s.id,title:v?v[vi].title:s.title,content:v?v[vi].content:s.content,variants:v,activeVariant:vi,vv:{}};
 varVals[p.id]=chatFill(chat,p,vi);chat.pages.unshift(p);chatSave();return p}
function chatVariant(chat,p,vi){p.activeVariant=vi;p.title=p.variants[vi].title;p.content=p.variants[vi].content;varVals[p.id]=chatFill(chat,p,vi);chatSave()}
function newChat(){var c={id:'c'+rid(),name:'',policy:'',eff:'',prem:'',noted:false,note:'',padMin:true,opened:false,pages:[]};lastChatId=c.id;chats.push(c);return c}
function addChat(silent){if(chats.length>=CHAT_MAX){showToast('Up to '+CHAT_MAX+' chats at once. Close one first.');return}
 var c=newChat();copyOnNew();chatSave();renderChats();if(!silent){var n=document.querySelector('.chat[data-id="'+c.id+'"] .chat-name');if(n)n.focus()}}
/* cleared / closed chats can be restored with Undo (this tab only) */
function trashSave(){try{sessionStorage.setItem(TKEY,JSON.stringify(chatTrash))}catch(e){}}
function trashRestore(){try{var s=JSON.parse(sessionStorage.getItem(TKEY)||'null');chatTrash=(Array.isArray(s)?s:[]).filter(function(x){return x&&x.chat&&Array.isArray(x.chat.pages)}).slice(-10)}catch(e){chatTrash=[]}}
function paintTrash(){var b=$('undo-chat'),n=chatTrash.length;b.disabled=!n;b.title=n?'Restore the last cleared chat ('+n+' saved)':'No cleared chats to restore'}
function trashPush(chat,at){if(chatEmpty(chat))return null;var e={at:at,chat:JSON.parse(JSON.stringify(chat))};chatTrash.push(e);if(chatTrash.length>10)chatTrash.shift();trashSave();paintTrash();return e}
function chatUndo(e){var c=e.chat,slot=(chats[e.at]&&chatEmpty(chats[e.at]))?chats[e.at]:chats.filter(chatEmpty)[0],r;
 if(slot){Object.assign(slot,{name:c.name,policy:c.policy,eff:c.eff,prem:c.prem,note:c.note,noted:c.noted,padMin:c.padMin,opened:!!c.opened,pages:c.pages});r=slot}
 else if(chats.length<CHAT_MAX){r=Object.assign({},c,{id:'c'+rid()});chats.splice(Math.min(e.at,chats.length),0,r)}
 else{showToast('All '+CHAT_MAX+' chat slots are in use. Close or clear a chat first.');return false}
 r.pages.forEach(function(p){var a=p.activeVariant||0;if(!p.vv)p.vv={};varVals[p.id]=p.vv[a]||(p.vv[a]={})});
 lastChatId=r.id;chatSave();if(view==='chats')renderChats();return true}
function chatUndoEntry(e){if(chatTrash.indexOf(e)<0)return true;if(!chatUndo(e))return false;chatTrash.splice(chatTrash.indexOf(e),1);trashSave();paintTrash();return true}
function undoLast(){var e=chatTrash[chatTrash.length-1];if(!e){showToast('No cleared chats to restore.');return}if(chatUndoEntry(e)){showToast('Chat restored.');setView('chats')}}
function copyOnNew(){var c=SET.nc;if(!c||!c.on||!String(c.text||'').trim())return;copyText(c.text,'Copied your new chat message.')}
function copyOnClose(chat){var c=SET.cc;if(!c||!c.on||chatEmpty(chat)||chat.opened)return;chat.opened=true;chatSave();if(!String(c.text||'').trim())return;copyText(c.text,'Copied your message.')}
function clearChat(chat){if(chatEmpty(chat))return;var ent=trashPush(chat,chats.indexOf(chat));
 chat.name=chat.policy=chat.eff=chat.prem=chat.note='';chat.noted=false;chat.opened=false;chat.pages=[];chatSave();renderChats();
 if(ent)showUndo('Chat cleared',function(){return chatUndoEntry(ent)})}
function closeChat(chat){var i=chats.indexOf(chat);if(i<0)return;var ent=trashPush(chat,i);chats.splice(i,1);chatSave();renderChats();
 if(ent)showUndo('Chat closed',function(){return chatUndoEntry(ent)})}
function chatCard(chat,p,root){
 var card=el('div','cp'),h=el('div','cp-h'),t=el('div','cp-t');t.textContent=p.title;
 var cp=el('button','btn tone',ic('copy')+'<span>Copy</span>');cp.title='Copy this note';cp.setAttribute('aria-label','Copy '+p.title);
 cp.onclick=function(){var r=composeSpiel(p);return copyText(r.text,r.blank?'Copied. '+r.blank+(r.blank>1?' variables are':' variable is')+' still blank.':'Copied to clipboard.',function(){
  if(!chat.noted&&isNotation(p)){chat.noted=true;chatSave();if(root._flag)root._flag()}})};
 var ed=el('button','ib sm',ic('pen'));ed.title='Edit the template';ed.setAttribute('aria-label','Edit template '+p.title);
 ed.onclick=function(){if(findTpl(p.src))openEdit(p.src);else showToast('The original template no longer exists.')};
 var rm=el('button','ib sm',ic('trash'));rm.title='Clear this template';rm.setAttribute('aria-label','Clear '+p.title);
 rm.onclick=function(){var i=chat.pages.indexOf(p);if(i<0)return;chat.pages.splice(i,1);chatSave();card.remove();if(!chat.pages.length&&root._body)root._body();if(root._flag)root._flag();
  showUndo('Template cleared',function(){if(chat.pages.indexOf(p)<0){chat.pages.splice(Math.min(i,chat.pages.length),0,p);chatSave();var r=document.querySelector('.chat[data-id="'+chat.id+'"]');if(r&&r._body)r._body()}})};
 h.append(t,cp,ed,rm);card.append(h);
 if(p.variants&&p.variants.length>1){var vb=el('div','cp-v');
  p.variants.forEach(function(v,i){var b=el('button',i===(p.activeVariant||0)?'on':'');b.type='button';b.textContent=v.title;
   b.onclick=function(){if(i===(p.activeVariant||0))return;chatVariant(chat,p,i);card.replaceWith(chatCard(chat,p,root))};vb.append(b)});card.append(vb)}
 const dok=e=>e.button===0&&e.target instanceof Element&&!e.target.closest('button,a,input,textarea,select,img,.var,.cp-v,[contenteditable]:not([contenteditable="false"])');
 card.addEventListener('mousedown',e=>{if(e.detail>1&&dok(e))e.preventDefault()});
 card.addEventListener('dblclick',e=>{if(!dok(e))return;e.preventDefault();getSelection()?.removeAllRanges();cp.click()});
 var c=el('div','cp-c');buildSpiel(c,p);card.append(c);return card}
function chatEl(chat,idx){
 var root=el('section','chat');root.dataset.id=chat.id;
 var h=el('div','chat-h'),lb=el('b');lb.textContent='Chat '+(idx+1)+':';
 var nm=el('input','chat-name');nm.type='text';nm.placeholder='Customer name';nm.value=chat.name;nm.maxLength=80;nm.spellcheck=false;nm.autocomplete='off';nm.setAttribute('aria-label','Customer name for chat '+(idx+1));
 nm.oninput=function(){chatSet(chat,root,'name',nm.value.trim());root._flag()};
 var flag=el('span','chat-flag');flag.textContent='Notation not yet written';flag.title='Copy a Notations or What if template to clear this';
 root._flag=function(){flag.hidden=!((chat.name||chat.pages.length)&&!chat.noted)};
 root.addEventListener('focusin',function(){lastChatId=chat.id});root.addEventListener('pointerdown',function(){lastChatId=chat.id});
 var x=el('button','ib sm',CHAT_X);x.title='Close this chat';x.setAttribute('aria-label','Close chat '+(idx+1));x.onclick=function(){copyOnClose(chat);closeChat(chat)};
 var tr=el('button','ib sm',ic('trash'));tr.title='Clear this chat';tr.setAttribute('aria-label','Clear chat '+(idx+1));tr.onclick=function(){copyOnClose(chat);clearChat(chat)};
 var acts=el('div','chat-acts');acts.append(tr,x);var br=el('span','chat-br');
 h.append(lb,nm,flag);
 var s=el('div','chat-s'),si=el('input');si.type='text';si.autocomplete='off';si.spellcheck=false;si.placeholder='Search templates (e.g. vehicle, payment)';si.setAttribute('aria-label','Search documentation for chat '+(idx+1));s.append(si,acts);
 var res=el('div','chat-res');res.hidden=true;
 var body=el('div','chat-body'),ui=chatUI[chat.id]||(chatUI[chat.id]={sel:0,list:[]});
 var paintBody=function(){body.innerHTML='';
  if(!chat.pages.length){var em=el('div','chat-empty');em.textContent='';body.append(em);return}
  chat.pages.forEach(function(p){body.append(chatCard(chat,p,root))})};
 root._body=paintBody;
 var paintRes=function(){var q=si.value;res.innerHTML='';if(!q.trim()){res.hidden=true;ui.list=[];return}
  ui.list=docSearch(q).slice(0,40);res.hidden=false;ui.sel=Math.min(ui.sel,Math.max(0,ui.list.length-1));
  if(!ui.list.length){var n=el('div','chat-none');n.textContent='No template matches that.';res.append(n);return}
  ui.list.forEach(function(e,i){var b=el('button',i===ui.sel?'sel':'');b.type='button';var a=el('span','rt'),c=el('span','rs');a.textContent=e.title;c.textContent=e.chap+' \u203a '+(e.board||'Other');b.append(a,c);b.onclick=function(){pick(e)};res.append(b)})};
 var pick=function(e){chatOpenPage(chat,e);si.value='';ui.sel=0;paintRes();paintBody();body.scrollTop=0;root._flag()};
 si.oninput=function(){ui.sel=0;paintRes()};
 si.onkeydown=function(e){
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!ui.list.length)return;e.preventDefault();ui.sel=(ui.sel+(e.key==='ArrowDown'?1:-1)+ui.list.length)%ui.list.length;paintRes();var b=res.children[ui.sel];if(b&&b.scrollIntoView)b.scrollIntoView({block:'nearest'})}
  else if(e.key==='Enter'){if(ui.list[ui.sel]){e.preventDefault();pick(ui.list[ui.sel])}}
  else if(e.key==='Escape'){si.value='';paintRes()}};
 root.append(h,s,res,body);paintBody();root._flag();
 var pad=el('div','chat-pad'),pdh=el('div','chat-pad-h'),pdt=el('b');pdt.textContent='Scratch pad';
 var pcl=el('button','ib sm',ic('trash')),pta=el('textarea');
 pcl.type='button';pcl.title='Clear the scratch pad';pcl.setAttribute('aria-label','Clear scratch pad for chat '+(idx+1));
 pta.placeholder='';pta.spellcheck=false;pta.value=chat.note||'';pta.setAttribute('aria-label','Scratch pad for chat '+(idx+1));
 var paintNote=function(){pdt.classList.toggle('has',!!pta.value.trim())};
 var paintMin=function(){pad.classList.toggle('min',!!chat.padMin);pdh.title=chat.padMin?'Click to expand the scratch pad':'Click to minimize the scratch pad'};
 pdh.addEventListener('click',function(e){if(!e.target.closest('button')){chat.padMin=!chat.padMin;paintMin();chatSave()}});
 pta.addEventListener('input',function(){chat.note=pta.value;paintNote();chatSaveSoon()});
 pcl.onclick=function(){var old=pta.value;if(!old.trim()){showToast('The scratch pad is already empty.');return}
  pta.value='';chat.note='';paintNote();chatSave();
  showUndo('Scratch pad cleared',function(){if(chats.indexOf(chat)<0)return false;chat.note=old;chatSave();var t=document.querySelector('.chat[data-id="'+chat.id+'"] .chat-pad textarea');if(t){t.value=old;t.dispatchEvent(new Event('input'))}})};
 pdh.append(pdt,pcl);pad.append(pdh,pta);root.append(pad);paintMin();paintNote();return root}
function isNotation(p){return!!findTpl(p.src)}
function renderChats(){var box=$('chats');box.innerHTML='';
 if(!chats.length){var e=el('div','chats-none');var b=el('button','btn fill','+ New chat');b.onclick=function(){addChat()};e.append(b);box.append(e);return}
 chats.forEach(function(c,i){box.append(chatEl(c,i))})}
/* ---- template browser ---- */
function planChat(){var free=chats.filter(function(c){return!(c.name||c.policy||c.eff||c.prem)})[0];if(free)return free;if(chats.length<CHAT_MAX)return null;return chats.filter(function(x){return x.id===lastChatId})[0]||chats[0]}
function addToChat(e){var chat=planChat()||newChat(),dup=chat.pages.some(function(p){return p.src===e.page.id&&(p.activeVariant||0)===e.vi});lastChatId=chat.id;
 if(!dup)chatOpenPage(chat,e);chatSave();var n=chats.indexOf(chat)+1;setView('chats');showToast(dup?'\u201c'+e.title+'\u201d is already in Chat '+n+'.':'Added \u201c'+e.title+'\u201d to Chat '+n+'.')}
function tx(t,c,x){var e=el(t,c);e.textContent=x;return e}
var tsel={cid:'',b:''},tq='';function chOf(id){for(var i=0;i<D.chapters.length;i++)if(D.chapters[i].id===id)return D.chapters[i];return null}
function known(ch,p){return ch.boards.some(function(b){return b.id===p.board})}
function tplCard(p,vi,crumb){var n=p.variants&&p.variants.length?p.variants.length:1;vi=Math.min(vi,n-1);var cur=n>1?p.variants[vi]:p,card=el('div','cp'),hh=el('div','cp-h');
 if(crumb)card.append(tx('div','hint',crumb));
 var use=el('button','btn tone',ic('plus')+'<span>Add to chat</span>'),ed=el('button','ib sm',ic('pen'));use.type=ed.type='button';
 use.onclick=function(){addToChat({page:p,vi:vi,title:cur.title})};
 ed.title='Edit the template';ed.setAttribute('aria-label','Edit template '+cur.title);ed.onclick=function(){openEdit(p.id)};
 hh.append(tx('div','cp-t',cur.title),use,ed);card.append(hh);
 if(n>1&&!crumb){var vb=el('div','cp-v');p.variants.forEach(function(v,i){var b=el('button',i===vi?'on':'');b.type='button';b.textContent=v.title;b.onclick=function(){shown[p.id]=i;renderTpl()};vb.append(b)});card.append(vb)}
 card.append(tx('div','cp-c',cur.content));return card}
function tgrid(list){var g=el('div','tl');list.forEach(function(p){g.append(tplCard(p,shown[p.id]||0))});return g}
function renderTpl(){var nav=$('tpl-nav'),main=$('tpl-main'),q=tq.trim();nav.textContent='';main.textContent='';
 if(!chOf(tsel.cid))tsel={cid:D.chapters.length?D.chapters[0].id:'',b:''};
 function pickSel(cid,b){tsel={cid:cid,b:b};tq='';$('tpl-q').value='';renderTpl()}
 D.chapters.forEach(function(ch){
  var h=el('div','sd-gh'),all=el('button','sd-gt'+(!q&&tsel.cid===ch.id&&tsel.b===''?' on':'')),ad=el('button','ib sm',ic('plus')),ed=el('button','ib sm',ic('pen'));
  all.type=ad.type=ed.type='button';all.append(tx('span','',ch.name),tx('i','',ch.pages.length));all.title='Show everything in '+ch.name;
  all.onclick=function(){pickSel(ch.id,'')};
  ad.title='Add a section to '+ch.name;ad.setAttribute('aria-label','Add a section to '+ch.name);ad.onclick=function(){openCat({kind:'sec',cid:ch.id})};
  ed.title='Rename or delete '+ch.name;ed.setAttribute('aria-label','Edit category '+ch.name);ed.onclick=function(){openCat({kind:'cat',cid:ch.id})};
  h.append(all,ad,ed);nav.append(h);
  var items=ch.boards.map(function(b){return[b.id,b.name,ch.pages.filter(function(p){return p.board===b.id}).length,true]});
  var oth=ch.pages.filter(function(p){return!known(ch,p)}).length;if(oth)items.push(['__o','Other',oth,false]);
  items.forEach(function(x){var r=el('div','sd-r'),b=el('button','sd-i'+(!q&&tsel.cid===ch.id&&tsel.b===x[0]?' on':''));b.type='button';b.append(tx('span','',x[1]),tx('i','',x[2]));
   b.onclick=function(){pickSel(ch.id,x[0])};r.append(b);
   if(x[3]){var e2=el('button','ib sm sd-e',ic('pen'));e2.type='button';e2.title='Rename or delete this section';e2.setAttribute('aria-label','Edit section '+x[1]);e2.onclick=function(){openCat({kind:'sec',cid:ch.id,id:x[0]})};r.append(e2)}
   nav.append(r)})});
 var ac=el('button','btn tone sm','+ Category');ac.type='button';ac.style.cssText='margin-top:14px;align-self:flex-start';ac.onclick=function(){openCat({kind:'cat'})};nav.append(ac);
 if(!D.chapters.length){main.append(tx('div','empty','No categories yet. Use + Category to make one, like Notations or What Ifs.'));return}
 var ch=chOf(tsel.cid),head=el('div','tl-h');
 if(q){var r=docSearch(q);head.append(tx('h2','','Results for \u201c'+q+'\u201d'),tx('small','',r.length+' found'));main.append(head);
  if(!r.length){main.append(tx('div','empty','No template matches that.'));return}
  var g=el('div','tl');r.slice(0,60).forEach(function(e){g.append(tplCard(e.page,e.vi,e.chap+' \u203a '+(e.board||'Other')))});main.append(g);return}
 var bn=tsel.b,bd=ch.boards.filter(function(b){return b.id===bn})[0];
 if(bn&&bn!=='__o'&&!bd)bn=tsel.b='';
 head.append(tx('h2','',bn===''?ch.name:bn==='__o'?ch.name+' \u203a Other':ch.name+' \u203a '+bd.name));
 if(bn===''){var as=el('button','btn out sm','+ Section');as.type='button';as.onclick=function(){openCat({kind:'sec',cid:ch.id})};head.append(as)}
 var add=el('button','btn tone sm','+ Template');add.type='button';add.onclick=function(){openAdd(ch.id,bn==='__o'?'':bn)};head.append(add);main.append(head);
 if(bn===''&&ch.desc)main.append(tx('p','hint',ch.desc));
 var secs=bn===''?ch.boards.map(function(b){return{n:b.name,l:ch.pages.filter(function(p){return p.board===b.id})}}).concat([{n:'Other',l:ch.pages.filter(function(p){return!known(ch,p)})}]):[{n:'',l:ch.pages.filter(function(p){return bn==='__o'?!known(ch,p):p.board===bn})}];
 var any=false;secs.forEach(function(s){if(!s.l.length)return;any=true;if(s.n)main.append(tx('h3','tl-s',s.n));main.append(tgrid(s.l))});
 if(!any)main.append(tx('div','empty',bn===''&&!ch.boards.length?'No sections yet. Use + Section to add one, like Billing or Endorsements.':'No templates here yet. Use + Template.'))}
/* ---- categories + sections: add, rename, delete ---- */
var catCtx=null,catArm=0;
function catReset(){clearTimeout(catArm);catArm=0;$('cat-del').textContent='Delete'}
function openCat(c){catCtx=c;var ch=c.cid?chOf(c.cid):null,b=(c.id&&ch)?ch.boards.filter(function(x){return x.id===c.id})[0]:null,isCat=c.kind==='cat',edit=isCat?!!ch:!!b;
 $('cat-title').textContent=isCat?(edit?'Edit category':'Add category'):(edit?'Edit section':'Add section'+(ch?' to '+ch.name:''));
 $('cat-name').value=edit?(isCat?ch.name:b.name):'';
 $('cat-name').placeholder=isCat?'e.g. Notations, What Ifs':'e.g. Billing, Endorsements';
 $('cat-hint').textContent=edit?(isCat?'Deleting a category also deletes every template in it.':'Deleting a section keeps its templates. They move to Other.'):(isCat?'A category groups sections, like Notations or What Ifs.':'A section groups templates inside a category, like Billing or Endorsements.');
 $('cat-del').hidden=!edit;catReset();openModal('cat-modal');setTimeout(function(){var n=$('cat-name');n.focus();n.select()},40)}
function saveCat(){var c=catCtx;if(!c)return;var name=$('cat-name').value.trim(),low=name.toLowerCase();if(!name){showToast('Add a name first.');return}
 if(c.kind==='cat'){var ch=c.cid?chOf(c.cid):null;
  if(D.chapters.some(function(x){return x!==ch&&x.name.trim().toLowerCase()===low})){showToast('A category with that name already exists.');return}
  if(ch)ch.name=name;else{ch={id:'ch_'+rid(),name:name,desc:'',boards:[],pages:[]};D.chapters.push(ch);tsel={cid:ch.id,b:''}}}
 else{var ch2=chOf(c.cid);if(!ch2)return;var b=c.id?ch2.boards.filter(function(x){return x.id===c.id})[0]:null;
  if(ch2.boards.some(function(x){return x!==b&&x.name.trim().toLowerCase()===low})){showToast('That category already has a section with that name.');return}
  if(b)b.name=name;else{b={id:'b_'+rid(),name:name,border:'',bg:''};ch2.boards.push(b);tsel={cid:ch2.id,b:b.id}}}
 saveD();closeModal('cat-modal');renderTpl();showToast('Saved.')}
function delCat(){var c=catCtx,ch=c&&chOf(c.cid);if(!ch)return;var isCat=c.kind==='cat',n=isCat?ch.pages.length:0;
 if(!catArm){catArm=setTimeout(catReset,3000);$('cat-del').textContent=isCat&&n?'Click again: delete '+n+' template'+(n>1?'s':''):'Click again to delete';return}
 catReset();
 if(isCat){D.chapters.splice(D.chapters.indexOf(ch),1);if(tsel.cid===ch.id)tsel={cid:'',b:''}}
 else{var moved=0;ch.boards=ch.boards.filter(function(b){return b.id!==c.id});ch.pages.forEach(function(p){if(p.board===c.id){p.board='';moved++}});
  if(tsel.cid===ch.id&&tsel.b===c.id)tsel={cid:ch.id,b:moved?'__o':''}}
 saveD();closeModal('cat-modal');renderTpl();showToast(isCat?'Category deleted.':'Section deleted.')}
$('cat-save').onclick=saveCat;$('cat-del').onclick=delCat;$('cat-cancel').onclick=function(){closeModal('cat-modal')};
$('cat-name').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();saveCat()}});
/* ---- template editor: one tab per variant ---- */
function openModal(id){$(id).classList.add('open');document.querySelectorAll('#'+id+' textarea').forEach(autosize)}
function closeModal(id){$(id).classList.remove('open')}
function blankVariant(){return{title:'',content:''}}
function vsCapture(){if(vs[vcur])vs[vcur]={title:$('page-title-input').value,content:$('page-content-input').value}}
function vsLoad(i){vcur=i;var v=vs[i]||blankVariant();$('page-title-input').value=v.title;$('page-content-input').value=v.content;autosize($('page-content-input'));renderVTabs()}
function renderVTabs(){var box=$('vt-scroll');box.textContent='';
 vs.forEach(function(_,i){var b=el('button',i===vcur?'on':'');b.type='button';b.textContent=String(i+1);b.setAttribute('role','tab');b.setAttribute('aria-selected',i===vcur?'true':'false');b.title='Variant '+(i+1);b.onclick=function(){if(i===vcur)return;vsCapture();vsLoad(i)};box.append(b)});
 var add=el('button','vt-add');add.type='button';add.textContent='+';add.title='Add a variant';add.setAttribute('aria-label','Add a variant');add.onclick=function(){vsCapture();vs.push(blankVariant());vsLoad(vs.length-1);box.scrollLeft=box.scrollWidth;$('page-title-input').focus()};box.append(add);
 var d=$('vt-del');d.innerHTML=ic('trash');d.hidden=vs.length<2;d.title='Delete variant '+(vcur+1)}
$('vt-del').onclick=function(){if(vs.length<2)return;vsCapture();vs.splice(vcur,1);vsLoad(Math.min(vcur,vs.length-1))};
function resetDel(){clearTimeout(delArm);delArm=0;$('tpl-del').textContent='Delete'}
function fillSec(board){var ss=$('tpl-sec'),ch=chOf($('tpl-cat').value);ss.textContent='';
 var o0=el('option');o0.value='';o0.textContent='Other (no section)';ss.append(o0);
 if(ch)ch.boards.forEach(function(b){var o=el('option');o.value=b.id;o.textContent=b.name;ss.append(o)});
 ss.value=board||'';if(ss.selectedIndex<0)ss.selectedIndex=0}
function fillSel(cid,board){var cs=$('tpl-cat');cs.textContent='';
 D.chapters.forEach(function(ch){var o=el('option');o.value=ch.id;o.textContent=ch.name;cs.append(o)});
 cs.value=cid;if(cs.selectedIndex<0)cs.selectedIndex=0;fillSec(board)}
$('tpl-cat').onchange=function(){fillSec('')};
function openEdit(id){var f=findTpl(id);if(!f)return;editCtx={id:id};$('page-modal-title').textContent='Edit template';
 vs=f.p.variants&&f.p.variants.length?f.p.variants.map(function(v){return{title:v.title,content:v.content}}):[{title:f.p.title,content:f.p.content}];
 fillSel(f.ch.id,f.p.board);$('tpl-del').hidden=false;resetDel();openModal('page-modal');vsLoad(0)}
function openAdd(cid,board){var ch=chOf(cid);if(!ch)return;editCtx={cid:cid,board:board||''};$('page-modal-title').textContent='Add template';vs=[blankVariant()];
 fillSel(cid,board||'');$('tpl-del').hidden=true;resetDel();openModal('page-modal');vsLoad(0)}
function saveTpl(){vsCapture();var list=vs.map(function(v){return{title:v.title.trim(),content:v.content}});
 if(list.length>1){list=list.filter(function(v){return v.title||v.content.trim()});list.forEach(function(v,i){if(!v.title)v.title='Variant '+(i+1)})}
 if(!list.length||!list[0].title){showToast('Add a title first.');return}
 var variants=list.length>1?list:null,dest=chOf($('tpl-cat').value),board=$('tpl-sec').value;
 if(!dest){showToast('Pick a category first.');return}
 if(editCtx.id){var f=findTpl(editCtx.id);if(!f){closeModal('page-modal');return}var av=f.p.av||0;if(variants&&av>=variants.length)av=0;var a=variants?variants[av]:list[0];
  f.p.variants=variants;f.p.av=av;f.p.title=a.title;f.p.content=a.content;f.p.board=board;delete shown[f.p.id];
  if(f.ch!==dest){f.ch.pages.splice(f.ch.pages.indexOf(f.p),1);dest.pages.push(f.p)}}
 else dest.pages.push({id:'p_'+rid(),board:board,title:list[0].title,content:list[0].content,variants:variants,av:0});
 saveD();closeModal('page-modal');if(view==='tpl')renderTpl();showToast('Template saved.')}
$('tpl-save').onclick=saveTpl;$('tpl-cancel').onclick=function(){closeModal('page-modal')};
$('tpl-del').onclick=function(){if(!delArm){delArm=setTimeout(resetDel,3000);this.textContent='Click again to delete';return}
 resetDel();var f=editCtx&&editCtx.id&&findTpl(editCtx.id);if(!f)return;f.ch.pages.splice(f.ch.pages.indexOf(f.p),1);saveD();closeModal('page-modal');if(view==='tpl')renderTpl();showToast('Template deleted.')};
document.querySelectorAll('#page-modal [data-v]').forEach(function(b){b.onmousedown=function(e){e.preventDefault()};b.onclick=function(e){insertVar(b.dataset.v,e)}});
$('page-modal').addEventListener('mousedown',function(e){if(e.target===this)closeModal('page-modal')});
document.querySelectorAll('textarea').forEach(function(t){t.addEventListener('input',function(){autosize(t)})});
/* ---- save: rebuilds this very file with your template edits baked in ---- */
var fileH=null;
function dsHash(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)+'.'+s.length}
function buildFile(){
 var sig=dsHash(JSON.stringify(D)),c=document.documentElement.cloneNode(true);
 ['nav','chats','tpl-nav','tpl-main','vt-scroll','set-mode','set-sw'].forEach(function(id){var n=c.querySelector('#'+id);if(n)n.innerHTML=''});
 ['undo','toast'].forEach(function(id){var n=c.querySelector('#'+id);if(n){n.innerHTML='';n.className=''}});
 Array.prototype.forEach.call(c.querySelectorAll('.ov.open'),function(o){o.classList.remove('open')});
 Array.prototype.forEach.call(c.querySelectorAll('.menu.show'),function(m){m.classList.remove('show')});
 c.className=BASE.cls;c.setAttribute('style',BASE.sty);var s=c.querySelector('#ds-main');if(!s)throw new Error('script not found');
 var json=JSON.stringify({sig:sig,copyFill:SET.na?'na':'blank',opening:EMBED.opening||'',data:D}).replace(/</g,'\\u003c');
 s.textContent=s.textContent.replace(/\/\*EMBED_START\*\/[\s\S]*?\/\*EMBED_END\*\//,function(){return '/*EMBED_START*/'+json+'/*EMBED_END*/'});
 return {html:'<!DOCTYPE html>\n'+c.outerHTML,sig:sig}}
function dlFile(html){var u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='documentation.html';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},1000)}
async function saveFile(){
 var b;try{b=buildFile()}catch(e){showToast('Could not build the file.');return}
 try{
  if(window.showSaveFilePicker){
   if(!fileH)fileH=await window.showSaveFilePicker({suggestedName:'documentation.html',types:[{description:'HTML file',accept:{'text/html':['.html']}}]});
   var w=await fileH.createWritable();await w.write(b.html);await w.close();showToast('Saved to '+fileH.name+'.')
  }else{dlFile(b.html);showToast('Downloaded the updated file.')}
  EMBED.sig=b.sig;saveD()
 }catch(e){if(e&&e.name==='AbortError')return;fileH=null;dlFile(b.html);EMBED.sig=b.sig;saveD();showToast('Could not write to that file, so it was downloaded instead.')}}
/* ---- navigation + settings ---- */
var DEFCC="Thank you for contacting Allstate, where you're in good hands. My name is , and I'll be assisting you today.",DEFNC=(EMBED&&EMBED.opening&&String(EMBED.opening).trim())||DEFCC,SETK='ataraxia_docs_settings',SET={mode:'app',hue:null,fs:15,zoom:100,na:DEFNA,key:'',cc:{on:false,text:DEFCC},nc:{on:false,text:DEFNC}},ACC=[358,18,42,100,140,174,198,232,257,300,340],
 RES=['Ctrl+C','Ctrl+V','Ctrl+X','Ctrl+A','Ctrl+Z','Ctrl+Y','Ctrl+S','Ctrl+N','Ctrl+T','Ctrl+W'],
 KH='Click the box, then hold Ctrl, Alt or Meta and press almost any key: a letter, number, F-key, Space, the tilde key, an arrow, a symbol (for example Ctrl + Space or Ctrl + Tilde). It starts a new chat from anywhere on this page. Backspace clears it.',
 BASE={cls:document.documentElement.className,sty:document.documentElement.getAttribute('style')||''};
function buildNav(){var n=$('nav');n.textContent='';[['chats','Chats'],['tpl','Templates']].forEach(function(x){var b=el('button',x[0]===view?'on':'');b.type='button';b.textContent=x[1];b.setAttribute('role','tab');b.onclick=function(){setView(x[0])};n.append(b)})}
function setView(v){view=v;var c=v==='chats';$('chats').hidden=!c;$('tpl').hidden=c;$('undo-chat').hidden=!c;$('add-chat').hidden=!c;buildNav();if(c)renderChats();else renderTpl()}
function fixCC(){if(!SET.cc||typeof SET.cc!=='object')SET.cc={on:false,text:DEFCC};SET.cc.on=!!SET.cc.on;if(typeof SET.cc.text!=='string')SET.cc.text=DEFCC;
 if(!SET.nc||typeof SET.nc!=='object')SET.nc={on:false,text:DEFNC};SET.nc.on=!!SET.nc.on;if(typeof SET.nc.text!=='string')SET.nc.text=DEFNC}
function loadSet(){try{var s=JSON.parse(localStorage.getItem(SETK)||'null');if(s&&typeof s==='object')Object.assign(SET,s)}catch(e){}}
function saveSet(){try{localStorage.setItem(SETK,JSON.stringify(SET))}catch(e){}}
function applySet(){var r=document.documentElement,m=SET.mode;
 if(m==='app'){r.className=BASE.cls;r.setAttribute('style',BASE.sty)}
 else{r.className='';r.setAttribute('style','--h:'+(SET.hue==null?232:SET.hue)+';');r.classList.toggle('dark',m!=='light');r.classList.toggle('black',m==='black')}
 r.style.setProperty('--ds-fs',SET.fs+'px')}
function paintSet(){document.documentElement.classList.toggle('na-on',!!SET.na);var m=$('set-mode');m.textContent='';
 [['app','Match app'],['light','Light'],['dark','Dark'],['black','Black']].forEach(function(x){var b=el('button',SET.mode===x[0]?'on':'');b.type='button';b.textContent=x[1];b.onclick=function(){SET.mode=x[0];saveSet();applySet();paintSet()};m.append(b)});
 var w=$('set-sw');w.textContent='';
 ACC.forEach(function(h){var b=el('button',SET.mode!=='app'&&SET.hue===h?'on':'');b.type='button';b.style.setProperty('--c',h);b.title='Accent color';b.setAttribute('aria-label','Accent color');
  b.onclick=function(){if(SET.mode==='app')SET.mode=/\bblack\b/.test(BASE.cls)?'black':/\bdark\b/.test(BASE.cls)?'dark':'light';SET.hue=h;saveSet();applySet();paintSet()};w.append(b)});
 $('set-fs').value=SET.fs;$('set-fsv').textContent=SET.fs+' px';$('set-zoom').value=SET.zoom||100;$('set-zoomv').textContent=(SET.zoom||100)+'%';$('set-na').classList.toggle('on',!!SET.na);$('set-na').setAttribute('aria-checked',SET.na?'true':'false');$('set-bl').classList.toggle('on',!SET.na);$('set-bl').setAttribute('aria-checked',SET.na?'false':'true');
 $('set-key').value=SET.key?SET.key.split('+').join(' + '):'';$('set-key-clear').hidden=!SET.key;$('set-key-hint').textContent=KH;var cc=SET.cc;$('set-cc').classList.toggle('on',!!cc.on);$('set-cc').setAttribute('aria-checked',cc.on?'true':'false');$('set-cc-text').value=cc.text;var nc=SET.nc;$('set-nc').classList.toggle('on',!!nc.on);$('set-nc').setAttribute('aria-checked',nc.on?'true':'false');$('set-nc-text').value=nc.text}
var KPUN={Space:'Space',Backquote:'Tilde',Minus:'-',Equal:'=',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Backslash:'\\'};
function keyName(e){var k=e.code||'';
 if(/^Key[A-Z]$/.test(k))return k.slice(3);if(/^Digit\d$/.test(k))return k.slice(5);if(/^Numpad\d$/.test(k))return 'Num'+k.slice(6);
 if(/^F([1-9]|1[0-2])$/.test(k)||/^(Arrow(Up|Down|Left|Right)|Home|End|PageUp|PageDown|Insert)$/.test(k))return k;
 return KPUN[k]||''}
function comboOf(e){var n=keyName(e);if(!n||(!(e.ctrlKey||e.altKey||e.metaKey)&&!/^F\d/.test(n)))return'';
 var m=[];if(e.ctrlKey)m.push('Ctrl');if(e.altKey)m.push('Alt');if(e.shiftKey)m.push('Shift');if(e.metaKey)m.push('Meta');return m.concat(n).join('+')}
function applyZoom(){var z=(+SET.zoom||100)/100,p=Math.round(z*100);['chats','tpl'].forEach(function(id){$(id).style.zoom=z});$('zm-pct').textContent=p+'%';$('zm-out').disabled=z<=.5;$('zm-in').disabled=z>=1.5;var r=$('set-zoom');if(r){r.value=p;$('set-zoomv').textContent=p+'%'}}
function setZoom(v){SET.zoom=Math.min(150,Math.max(50,Math.round(v/5)*5));saveSet();applyZoom()}
$('zm-out').onclick=function(){setZoom((+SET.zoom||100)-5)};$('zm-in').onclick=function(){setZoom((+SET.zoom||100)+5)};$('zm-pct').onclick=function(){setZoom(100)};
$('undo-chat').onclick=undoLast;$('add-chat').onclick=function(){addChat()};$('save-file').onclick=saveFile;
document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='s'){e.preventDefault();saveFile()}});
/* ---- variables (same behaviour as the app) ---- */
(function(){var M=document.body;
 function vOf(e){return e.target&&e.target.closest?e.target.closest('.var:not(.bool):not(.opt)'):null}
 function bOf(e){return e.target&&e.target.closest?e.target.closest('.var.bool'):null}
 M.addEventListener('focusin',function(e){var v=vOf(e);if(v)setTimeout(function(){selectAllIn(v)},0)});
 M.addEventListener('focusout',function(e){var v=vOf(e);if(v)finishVar(v)});
 M.addEventListener('click',function(e){var b=bOf(e);if(b)toggleBool(b)});
 M.addEventListener('keydown',function(e){var b=bOf(e);if(b){if(e.key===' '){e.preventDefault();toggleBool(b)}else if(e.key==='Enter')e.preventDefault();return}
  var v=vOf(e);if(v&&(e.key==='Enter'||e.key==='Escape')){e.preventDefault();v.blur()}});
 M.addEventListener('paste',function(e){var v=vOf(e);if(!v)return;e.preventDefault();pasteIntoVar(v,(e.clipboardData||window.clipboardData).getData('text'))});
 M.addEventListener('input',function(e){var v=vOf(e);if(v)onVarInput(v,e)});
 document.addEventListener('click',closeMenus);
 document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeMenus();closeModal('page-modal')}})})();
addEventListener('pagehide',chatSave);document.addEventListener('visibilitychange',function(){if(document.hidden)chatSave()});
loadD();loadSet();fixCC();applySet();applyZoom();chatRestore();trashRestore();paintTrash();
$('tpl-q').oninput=function(){tq=this.value;renderTpl()};
$('help-btn').onclick=function(){openModal('help-modal')};
$('set-btn').onclick=function(){paintSet();openModal('set-modal')};
$('set-close').onclick=function(){closeModal('set-modal')};
$('set-reset').onclick=function(){SET={mode:'app',hue:null,fs:15,zoom:100,na:DEFNA,key:'',cc:{on:false,text:DEFCC},nc:{on:false,text:DEFNC}};saveSet();applySet();applyZoom();paintSet()};
document.documentElement.classList.toggle('na-on',!!SET.na);
$('set-na').onclick=function(){SET.na=!SET.na;saveSet();paintSet()};$('set-bl').onclick=function(){SET.na=false;saveSet();paintSet()};$('set-zoom').oninput=function(){setZoom(+this.value)};
$('set-fs').oninput=function(){SET.fs=+this.value;saveSet();applySet();$('set-fsv').textContent=SET.fs+' px'};
$('set-key-clear').onclick=function(){SET.key='';saveSet();paintSet()};
$('set-cc').onclick=function(){SET.cc.on=!SET.cc.on;saveSet();paintSet()};
$('set-cc-text').oninput=function(){SET.cc.text=this.value;saveSet()};
$('set-cc-reset').onclick=function(){SET.cc.text=DEFCC;saveSet();paintSet();autosize($('set-cc-text'))};
$('set-nc').onclick=function(){SET.nc.on=!SET.nc.on;saveSet();paintSet()};
$('set-nc-text').oninput=function(){SET.nc.text=this.value;saveSet()};
$('set-nc-reset').onclick=function(){SET.nc.text=DEFNC;saveSet();paintSet();autosize($('set-nc-text'))};
$('set-key').addEventListener('keydown',function(e){if(e.key==='Tab'||e.key==='Escape')return;e.preventDefault();e.stopPropagation();
 if(e.key==='Backspace'||e.key==='Delete'){SET.key='';saveSet();paintSet();return}
 if(['Control','Alt','Shift','Meta'].indexOf(e.key)>-1)return;
 var c=comboOf(e);if(!c||RES.indexOf(c)>-1){$('set-key-hint').textContent='That combination cannot be used. Hold Ctrl, Alt or Meta with a letter, number, F-key, Space, Tilde, arrow or symbol (the browser keeps Ctrl + C, V, X, A, Z, Y, S, N, T, W).';return}
 SET.key=c;saveSet();paintSet()});
['set-modal','help-modal','cat-modal'].forEach(function(id){$(id).addEventListener('mousedown',function(e){if(e.target===this)closeModal(id)})});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeModal('set-modal');closeModal('help-modal');closeModal('cat-modal')}});
document.addEventListener('keydown',function(e){if(e.repeat||!SET.key||e.target===$('set-key')||document.querySelector('.ov.open'))return;
 if(comboOf(e)!==SET.key)return;e.preventDefault();setView('chats');addChat()},true);
setView('chats');`;
function docsStandaloneHtml(){
 const root=document.documentElement,cls=['dark','black','pad-glass','pad-color'].filter(c=>root.classList.contains(c)).join(' '),sty=root.getAttribute('style')||'';
 let css='';document.querySelectorAll('style').forEach(s=>{if(s.textContent.length>css.length)css=s.textContent});/* the app's own stylesheet: the file looks exactly like the app and follows your current theme */
 const consts='var IC='+JSON.stringify(IC)+';const ic='+ic.toString()+';const clamp='+clamp.toString()+';const phOf='+phOf.toString()+';var TOK='+JSON.stringify(TOK)+';var VKIND='+JSON.stringify(VKIND)+';var VLABEL='+JSON.stringify(VLABEL)+';var SIMPLE_VAR='+SIMPLE_VAR.toString()+';var VOPT_RE='+VOPT_RE.toString()+';';
 const fns=[el,placeMenu,closeMenus,toggleDropdown,getVarKind,scanVars,splitTop,parseOpts,boolDef,setBool,toggleBool,makeBool,makePlainOpt,makeInlineOpt,makeMultiOpt,makeOpt,makeVar,buildSpiel,composeSpiel,
  fmtDate,caretOff,setCaret,selectAllIn,commitVar,finishVar,insertIntoVar,pasteIntoVar,onVarInput,writeClipboard,fallbackCopy,copyText,showToast,autosize,insertVar,
  fmtPolicy,fmtEff,fieldIdx,blankTok,chatFill,chatSet,inkFor,applyColors,showUndo,paintUndo].map(f=>f.toString()).join('\n');
 const embed={copyFill:(appData.settings&&appData.settings.copyFill)==='na'?'na':'blank',sig:docSig()+'~s2',opening:(()=>{try{return openingText()}catch(e){return''}})(),data:docBundle()};
 const js=consts+'\n'+fns+'\n'+DS_JS.replace('/*EMBED_START*/null/*EMBED_END*/',()=>'/*EMBED_START*/'+JSON.stringify(embed).replace(/</g,'\\u003c')+'/*EMBED_END*/');
 return '<!DOCTYPE html>\n<html lang="en" class="'+cls+'" style="'+escAttr(sty)+'"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Documentation</title><style>'+css+'\n'+DS_CSS+'</style></head><body>'+DS_BODY+'<scr'+'ipt id="ds-main">'+js+'</scr'+'ipt></body></html>'}
load();applyTheme();applySiteName(true);renderAll();setEdit(false,true);$('ws').addEventListener('pointerdown',layoutDown);
$('site-name-input').addEventListener('input',e=>{appData.settings.title=e.target.value;persistLocal();applySiteName(false)});
$('agent-name-input').addEventListener('input',e=>{appData.settings.agentName=e.target.value;persistLocal()});
$('site-name-input').addEventListener('change',e=>{if(!e.target.value.trim()){appData.settings.title=DEF_NAME;persistLocal()}applySiteName(true)});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',applyTheme);

// --- Data Export & Import ---
function backupJSON(){let a='';try{a=localStorage.getItem('ataraxia_avatar')||''}catch(e){}
  return JSON.stringify({appData:appData,lockData:{c:null,a:a}},null,2)}
function exportAppData(){const url=URL.createObjectURL(new Blob([backupJSON()],{type:'application/json'})),a=document.createElement('a');
  a.href=url;a.download=fileName()+'_backup.json';document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);showToast('Data exported.')}
function validAppData(d){return d&&typeof d==='object'&&!Array.isArray(d)&&
 Array.isArray(d.books)&&d.books.every(b=>b&&typeof b.id==='string'&&typeof b.name==='string')&&
 Array.isArray(d.chapters)&&d.chapters.every(c=>c&&typeof c.id==='string'&&typeof c.bookId==='string'&&typeof c.name==='string')&&
 Array.isArray(d.pages)&&d.pages.every(p=>validPageClip(p)&&typeof p.id==='string'&&typeof p.chapterId==='string')&&
 (d.containers===undefined||(Array.isArray(d.containers)&&d.containers.every(c=>c&&typeof c.id==='string'&&typeof c.chapterId==='string')))&&
 (d.folders===undefined||(Array.isArray(d.folders)&&d.folders.every(f=>f&&typeof f.id==='string'&&typeof f.bookId==='string')))}
