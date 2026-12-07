/* =========================================================================
   Credentialing Hub — data layer
   Every step carries a `c` (confidence) tag:
     "v"  verified against the payer's own site or CMS (link included)
     "t"  taken from the team's own training videos / voice note
     "x"  general process — CONFIRM with the payer before relying on it
   ========================================================================= */

/* ---------- The three legal entities ---------- */
const ENTITIES = {
  CA: { name: "Sleep Reset Medical Group of California", short: "MG of California", covers: "California only" },
  NJ: { name: "Sleep Reset Medical Group of New Jersey", short: "MG of New Jersey", covers: "New Jersey + New York" },
  PA: { name: "Sleep Reset Medical Group PA", short: "MG PA", covers: "Every other state" }
};
function entityFor(code) {
  if (code === "CA") return ENTITIES.CA;
  if (code === "NJ" || code === "NY") return ENTITIES.NJ;
  return ENTITIES.PA;
}

/* ---------- Medicare Administrative Contractors ---------- */
const MACS = {
  palmetto:  { name: "Palmetto GBA",                    url: "https://www.palmettogba.com/" },
  novitas:   { name: "Novitas Solutions",               url: "https://www.novitas-solutions.com/" },
  firstcoast:{ name: "First Coast Service Options",     url: "https://medicare.fcso.com/" },
  noridian:  { name: "Noridian Healthcare Solutions",   url: "https://med.noridianmedicare.com/" },
  wps:       { name: "WPS Government Health Administrators", url: "https://www.wpsgha.com/" },
  cgs:       { name: "CGS Administrators",              url: "https://www.cgsmedicare.com/" },
  ngs:       { name: "National Government Services",    url: "https://www.ngsmedicare.com/" }
};

/* ---------- States ----------
   mac       : Medicare Administrative Contractor key
   jur       : MAC jurisdiction code
   bcbs      : the Blue plan operating in that state
   anthem    : true when the Blue plan is Anthem (Elevance) -> Availity route
   uhc       : "onboard" (Onboard Pro) or "certify" (CertifyOS)
   multiblue : more than one Blue plan serves the state — confirm which one
   note      : state-specific warning
---------------------------------------------------------------- */
const STATES = {
  AL:{n:"Alabama",e:"🏈",mac:"palmetto",jur:"JJ",bcbs:"Blue Cross and Blue Shield of Alabama",anthem:false,uhc:"certify"},
  AK:{n:"Alaska",e:"🐻‍❄️",mac:"noridian",jur:"JF",bcbs:"Premera Blue Cross Blue Shield of Alaska",anthem:false,uhc:"onboard"},
  AZ:{n:"Arizona",e:"🌵",mac:"noridian",jur:"JF",bcbs:"Blue Cross Blue Shield of Arizona (AZ Blue)",anthem:false,uhc:"onboard"},
  AR:{n:"Arkansas",e:"💎",mac:"novitas",jur:"JH",bcbs:"Arkansas Blue Cross and Blue Shield",anthem:false,uhc:"onboard"},
  CA:{n:"California",e:"🌉",mac:"noridian",jur:"JE",bcbs:"Anthem Blue Cross of California",anthem:true,uhc:"onboard",multiblue:true,
      note:"California has two Blue plans: Anthem Blue Cross (Anthem/Availity route) and Blue Shield of California (separate company, separate contract). Confirm which one the contract is with."},
  CO:{n:"Colorado",e:"🏔️",mac:"novitas",jur:"JH",bcbs:"Anthem Blue Cross and Blue Shield Colorado",anthem:true,uhc:"onboard"},
  CT:{n:"Connecticut",e:"🦞",mac:"ngs",jur:"JK",bcbs:"Anthem Blue Cross and Blue Shield Connecticut",anthem:true,uhc:"onboard"},
  DE:{n:"Delaware",e:"🏖️",mac:"novitas",jur:"JL",bcbs:"Highmark Blue Cross Blue Shield Delaware",anthem:false,uhc:"onboard"},
  DC:{n:"District of Columbia",e:"🏛️",mac:"novitas",jur:"JL",bcbs:"CareFirst BlueCross BlueShield",anthem:false,uhc:"onboard"},
  FL:{n:"Florida",e:"🐊",mac:"firstcoast",jur:"JN",bcbs:"Florida Blue",anthem:false,uhc:"onboard"},
  GA:{n:"Georgia",e:"🍑",mac:"palmetto",jur:"JJ",bcbs:"Anthem Blue Cross and Blue Shield Georgia",anthem:true,uhc:"onboard"},
  HI:{n:"Hawaii",e:"🌺",mac:"noridian",jur:"JE",bcbs:"Hawaii Medical Service Association (HMSA)",anthem:false,uhc:"onboard"},
  ID:{n:"Idaho",e:"🥔",mac:"noridian",jur:"JF",bcbs:"Blue Cross of Idaho",anthem:false,uhc:"onboard",multiblue:true,
      note:"Idaho has two Blue plans: Blue Cross of Idaho and Regence BlueShield of Idaho. Confirm which one applies."},
  IL:{n:"Illinois",e:"🌽",mac:"ngs",jur:"J6",bcbs:"Blue Cross and Blue Shield of Illinois (HCSC)",anthem:false,uhc:"onboard"},
  IN:{n:"Indiana",e:"🏎️",mac:"wps",jur:"J8",bcbs:"Anthem Blue Cross and Blue Shield Indiana",anthem:true,uhc:"onboard"},
  IA:{n:"Iowa",e:"🚜",mac:"wps",jur:"J5",bcbs:"Wellmark Blue Cross and Blue Shield",anthem:false,uhc:"onboard"},
  KS:{n:"Kansas",e:"🌻",mac:"wps",jur:"J5",bcbs:"Blue Cross and Blue Shield of Kansas",anthem:false,uhc:"onboard",multiblue:true,
      note:"Kansas City metro is served by Blue KC, not BCBS of Kansas. Confirm by the practice's county."},
  KY:{n:"Kentucky",e:"🐎",mac:"cgs",jur:"J15",bcbs:"Anthem Blue Cross and Blue Shield Kentucky",anthem:true,uhc:"onboard"},
  LA:{n:"Louisiana",e:"⚜️",mac:"novitas",jur:"JH",bcbs:"Blue Cross and Blue Shield of Louisiana",anthem:false,uhc:"onboard"},
  ME:{n:"Maine",e:"🌲",mac:"ngs",jur:"JK",bcbs:"Anthem Blue Cross and Blue Shield Maine",anthem:true,uhc:"onboard"},
  MD:{n:"Maryland",e:"🦀",mac:"novitas",jur:"JL",bcbs:"CareFirst BlueCross BlueShield",anthem:false,uhc:"onboard"},
  MA:{n:"Massachusetts",e:"⚓",mac:"ngs",jur:"JK",bcbs:"Blue Cross Blue Shield of Massachusetts",anthem:false,uhc:"onboard"},
  MI:{n:"Michigan",e:"🚗",mac:"wps",jur:"J8",bcbs:"Blue Cross Blue Shield of Michigan",anthem:false,uhc:"onboard"},
  MN:{n:"Minnesota",e:"❄️",mac:"ngs",jur:"J6",bcbs:"Blue Cross and Blue Shield of Minnesota",anthem:false,uhc:"onboard"},
  MS:{n:"Mississippi",e:"🪕",mac:"novitas",jur:"JH",bcbs:"Blue Cross & Blue Shield of Mississippi",anthem:false,uhc:"onboard"},
  MO:{n:"Missouri",e:"🎺",mac:"wps",jur:"J5",bcbs:"Anthem Blue Cross and Blue Shield Missouri",anthem:true,uhc:"onboard",multiblue:true,
      note:"Kansas City metro is served by Blue KC, not Anthem. Confirm by the practice's county."},
  MT:{n:"Montana",e:"🦬",mac:"noridian",jur:"JF",bcbs:"Blue Cross and Blue Shield of Montana (HCSC)",anthem:false,uhc:"certify"},
  NE:{n:"Nebraska",e:"🌾",mac:"wps",jur:"J5",bcbs:"Blue Cross and Blue Shield of Nebraska",anthem:false,uhc:"onboard"},
  NV:{n:"Nevada",e:"🎰",mac:"noridian",jur:"JE",bcbs:"Anthem Blue Cross and Blue Shield Nevada",anthem:true,uhc:"onboard",
      note:"KNOWN BLOCKER, NOW ANSWERABLE — the team previously could not get Nevada approved because a physical in-state location was required. For Medicare there is a documented way through: a virtual-only group reports the CLINICIAN'S HOME ADDRESS on the 855B as its practice location, with a telehealth-only location type. First, though, check whether a Nevada enrollment is needed at all — Medicare follows where the clinician or group sits, not where patients live. Separately, Nevada mandates its own Uniform Credentialing Form on the commercial side, so expect extra paperwork there."},
  NH:{n:"New Hampshire",e:"🍁",mac:"ngs",jur:"JK",bcbs:"Anthem Blue Cross and Blue Shield New Hampshire",anthem:true,uhc:"onboard"},
  NJ:{n:"New Jersey",e:"🎡",mac:"novitas",jur:"JL",bcbs:"Horizon Blue Cross Blue Shield of New Jersey",anthem:false,uhc:"onboard"},
  NM:{n:"New Mexico",e:"🌶️",mac:"novitas",jur:"JH",bcbs:"Blue Cross and Blue Shield of New Mexico (HCSC)",anthem:false,uhc:"onboard"},
  NY:{n:"New York",e:"🗽",mac:"ngs",jur:"JK",bcbs:"Anthem Blue Cross and Blue Shield (formerly Empire)",anthem:true,uhc:"onboard",multiblue:true,
      note:"New York is split between several Blue plans by region (Anthem/Empire downstate, Excellus and Highmark upstate). Confirm the plan for the clinician's service area."},
  NC:{n:"North Carolina",e:"✈️",mac:"palmetto",jur:"JM",bcbs:"Blue Cross and Blue Shield of North Carolina",anthem:false,uhc:"onboard"},
  ND:{n:"North Dakota",e:"🛢️",mac:"noridian",jur:"JF",bcbs:"Blue Cross Blue Shield of North Dakota",anthem:false,uhc:"certify"},
  OH:{n:"Ohio",e:"🌰",mac:"cgs",jur:"J15",bcbs:"Anthem Blue Cross and Blue Shield Ohio",anthem:true,uhc:"onboard"},
  OK:{n:"Oklahoma",e:"🤠",mac:"novitas",jur:"JH",bcbs:"Blue Cross and Blue Shield of Oklahoma (HCSC)",anthem:false,uhc:"onboard"},
  OR:{n:"Oregon",e:"🦫",mac:"noridian",jur:"JF",bcbs:"Regence BlueCross BlueShield of Oregon",anthem:false,uhc:"onboard"},
  PA:{n:"Pennsylvania",e:"🔔",mac:"novitas",jur:"JL",bcbs:"Highmark Blue Cross Blue Shield",anthem:false,uhc:"onboard",multiblue:true,
      note:"Pennsylvania is split by region: Highmark (west/central), Independence Blue Cross (Philadelphia), Capital Blue Cross (south-central). Confirm by county."},
  RI:{n:"Rhode Island",e:"⛵",mac:"ngs",jur:"JK",bcbs:"Blue Cross & Blue Shield of Rhode Island",anthem:false,uhc:"onboard"},
  SC:{n:"South Carolina",e:"🌴",mac:"palmetto",jur:"JM",bcbs:"BlueCross BlueShield of South Carolina",anthem:false,uhc:"onboard"},
  SD:{n:"South Dakota",e:"🗿",mac:"noridian",jur:"JF",bcbs:"Wellmark Blue Cross and Blue Shield of South Dakota",anthem:false,uhc:"certify"},
  TN:{n:"Tennessee",e:"🎸",mac:"palmetto",jur:"JJ",bcbs:"BlueCross BlueShield of Tennessee",anthem:false,uhc:"onboard"},
  TX:{n:"Texas",e:"⭐",mac:"novitas",jur:"JH",bcbs:"Blue Cross and Blue Shield of Texas (HCSC)",anthem:false,uhc:"onboard"},
  UT:{n:"Utah",e:"🏜️",mac:"noridian",jur:"JF",bcbs:"Regence BlueCross BlueShield of Utah",anthem:false,uhc:"onboard"},
  VT:{n:"Vermont",e:"🥞",mac:"ngs",jur:"JK",bcbs:"Blue Cross and Blue Shield of Vermont",anthem:false,uhc:"onboard"},
  VA:{n:"Virginia",e:"🌼",mac:"palmetto",jur:"JM",bcbs:"Anthem Blue Cross and Blue Shield Virginia",anthem:true,uhc:"onboard",multiblue:true,
      note:"Medicare Part B for Arlington and Fairfax counties and the cities of Alexandria and Fairfax is handled by Novitas (JL), not Palmetto. CareFirst also serves Northern Virginia on the commercial side."},
  WA:{n:"Washington",e:"☕",mac:"noridian",jur:"JF",bcbs:"Premera Blue Cross",anthem:false,uhc:"onboard",multiblue:true,
      note:"Washington has two Blue plans: Premera Blue Cross and Regence BlueShield. Confirm which one applies."},
  WV:{n:"West Virginia",e:"⛰️",mac:"palmetto",jur:"JM",bcbs:"Highmark Blue Cross Blue Shield West Virginia",anthem:false,uhc:"onboard"},
  WI:{n:"Wisconsin",e:"🧀",mac:"ngs",jur:"J6",bcbs:"Anthem Blue Cross and Blue Shield Wisconsin",anthem:true,uhc:"onboard"},
  WY:{n:"Wyoming",e:"♨️",mac:"noridian",jur:"JF",bcbs:"Blue Cross Blue Shield of Wyoming",anthem:false,uhc:"certify"}
};

/* ---------- Which credentialing application a state mandates ----------
   Commercial payers mostly pull from CAQH, but some states designate the
   application by law. Where a state mandates its own form, CAQH alone is not
   enough — this is a frequent cause of "what am I supposed to submit?".       */
const STATE_CRED_APP = {
  IN:"caqh", KS:"caqh", KY:"caqh", MD:"caqh", MO:"caqh", NJ:"caqh",
  NM:"caqh", OH:"caqh", RI:"caqh", TN:"caqh", VT:"caqh", DC:"caqh",
  LA:"caqh_or_state", NV:"own", WA:"caqh_wa", CA:"caqh_2028"
};
const CRED_APP_TEXT = {
  caqh: { label:"CAQH is the state-designated application",
    d:"This state has adopted the CAQH application as its mandated or designated credentialing form, so a complete and attested CAQH profile is the submission. Confirm the payer is authorized on the profile.", c:"x" },
  caqh_or_state: { label:"CAQH or the state's own standardized application",
    d:"Louisiana insurers may accept either the state's Standardized Credentialing Application or the CAQH form. Ask the payer which they want before filling anything in.", c:"x" },
  own: { label:"This state has its own Uniform Credentialing Form",
    d:"Nevada uses its own Uniform Credentialing Form (NDOI-901) rather than relying on CAQH alone, though the form carries a CAQH reference field. Expect extra paperwork here on top of CAQH.", c:"x",
    link:"https://doi.nv.gov/uploadedFiles/doinvgov/_public-documents/Insurers/Uniform%20Credentialing.pdf", linkLabel:"Nevada Uniform Credentialing Form" },
  caqh_wa: { label:"Washington moved to CAQH — ProviderSource is retired",
    d:"Washington's state credentialing programme ran on Medversant's ProviderSource until it was switched off at the end of 2023; CAQH is the vendor from 2024. If a payer's instructions still mention ProviderSource or OneHealthPort/Medversant, they are out of date — use CAQH.", c:"x",
    link:"https://www.onehealthport.com/credentialing/credentialing-overview", linkLabel:"OneHealthPort credentialing" },
  caqh_2028: { label:"CAQH becomes mandatory here on 1 January 2028",
    d:"California's AB 1041 will require full-service health plans and insurers to use the current CAQH credentialing form from 1 January 2028. Until then, check each payer's own requirement.", c:"x" }
};
function credAppFor(code){
  const k = STATE_CRED_APP[code];
  return k ? CRED_APP_TEXT[k] : null;
}

/* ---------- Medicare telehealth enrollment ----------
   Verified against two independent MACs (Noridian JE and First Coast JN) and
   CMS's August 2026 MLN guidance. This is the rule that decides whether a new
   state enrollment is needed at all.                                           */
const TELEHEALTH = {
  headline: "You do not have to enroll in every state where patients live",
  body: "Medicare enrollment follows where the practitioner or the group is physically located — not where the beneficiary lives. Before standing up a new state, confirm an enrollment there is actually required. This is the single most common source of wasted credentialing work for a telehealth group.",
  link: "https://www.cms.gov/files/document/understanding-telehealth-enrollment.pdf",
  linkLabel: "CMS — Understanding Telehealth Enrollment",
  scenarios: [
    { t:"Clinician in private practice, no reassignment",
      d:"File an 855I with the MAC for the state they work from, listing the home address with a location type of \"Home Office for Administrative/Telehealth Use Only\". Claims pay based on the home location." },
    { t:"Clinician reassigning to a group that HAS a physical location in that state",
      d:"The clinician files an 855I to reassign, with no location listed. The group's 855B lists the group's physical location, not the clinician's home. Claims pay as if the service were delivered in person there." },
    { t:"Clinician reassigning to an OUT-OF-STATE group with a physical location",
      d:"File with the group's state MAC and flag the telehealth arrangement on the application or in a cover letter, naming the state the clinician resides in. The MAC verifies licensure only in the state where the clinician is located. Inter-jurisdictional reassignment is an alternative route worth asking the MAC about." },
    { t:"Clinician reassigning to a VIRTUAL-ONLY group with no physical location",
      d:"The group's 855B lists the CLINICIAN'S HOME ADDRESS as its practice location, with a telehealth-only location type. This is the documented way to enroll a group with no office in the state — it is what the physical-location requirement is really asking for." }
  ],
  extras: [
    "Co-working spaces with rentable office space are acceptable practice locations.",
    "Use \"Business Office for Administrative/Telehealth Use Only\" or \"Home Office for Administrative/Telehealth Use Only\" so the address is not published on Care Compare. To suppress an address while an application is processing, email QPP@cms.hhs.gov.",
    "There is no separate telehealth application — the enrollment record just has to reflect the real practice locations, services and licensure.",
    "Clinicians must be physically inside the US or its territories when furnishing telehealth billed to Medicare.",
    "Place of service: POS 02 when the patient is not at home, POS 10 when the patient is at home.",
    "Claims go to the MAC with jurisdiction over where the service was rendered."
  ]
};

/* ---------- Payers ---------- */
const PAYERS = {
  medicare: { name:"Medicare",            short:"Medicare", color:"#0B5394", initials:"MC",
              route:"PECOS (plus CMS I&A for access)" },
  aetna:    { name:"Aetna",               short:"Aetna",    color:"#7D3F98", initials:"AE",
              route:"Aetna's own join-the-network form" },
  cigna:    { name:"Cigna Healthcare",    short:"Cigna",    color:"#E87722", initials:"CI",
              route:"Phone first, then CAQH" },
  uhc:      { name:"UnitedHealthcare",    short:"UHC",      color:"#002677", initials:"UH",
              route:"Onboard Pro (or CertifyOS in 5 states)" },
  anthem:   { name:"Anthem / Blue Cross Blue Shield", short:"Anthem / BCBS", color:"#0066B3", initials:"BC",
              route:"Availity Essentials (Anthem states) or the local Blue plan" }
};

/* ---------- Who else has to act ----------
   Credentialing stalls on other people far more often than on paperwork.
   A step carries `needs` when it cannot be finished alone: someone has to
   sign, attest, accept, grant access or hand over a document only they hold. */
const PEOPLE = {
  clinician: "the clinician",
  ao:        "the Authorized Official",
  signatory: "whoever signs for the entity",
  availity:  "an Availity administrator",
  finance:   "whoever holds the policy or the bank details"
};
const PEOPLE_NOTE = {
  ao: "the PC's owner, or a delegated official on the enrollment"
};

/* ---------- Universal prerequisites ---------- */
const PREREQS = [
  { t:"Active, unrestricted state license for the state you are applying in", d:"The licence is what the whole application hangs on. Check the expiry date before you start — a licence expiring inside 90 days will stall credentialing.", c:"x",  needs:{who:PEOPLE.clinician, what:"they have to send you a current copy, and tell you if it is close to expiry"}, },
  { t:"Individual NPI (Type 1) live in NPPES with correct taxonomy", d:"Verify at the NPPES registry. The taxonomy must match the specialty you are enrolling. Wrong taxonomy is a common silent rejection.", c:"v", link:"https://npiregistry.cms.hhs.gov/", linkLabel:"NPPES NPI Registry" },
  { t:"Group NPI (Type 2) and TIN for the entity that covers this state", d:"Each of the three entities has its own NPI and TIN. Using the wrong entity's TIN is the fastest way to get an application denied.", c:"t" },
  { t:"CAQH profile complete, attested within 120 days, and the payer authorized", d:"CAQH now trades as DataSpring; the portal is the CAQH Provider Data Portal (formerly ProView) and the login is unchanged. Aetna, Cigna, UHC and Anthem all pull from it. An expired attestation is the single most common cause of a stalled commercial application.", c:"v", link:"https://proview.caqh.org/", linkLabel:"CAQH Provider Data Portal",  needs:{who:PEOPLE.clinician, what:"only they can attest their own CAQH profile and authorize the payer"}, },
  { t:"DEA registration for each state the clinician practices in, if prescribing", d:"Cigna asks for one per practising state. If the clinician does not hold one, Cigna accepts a DEA certificate form instead.", c:"v",  needs:{who:PEOPLE.clinician, what:"the registration is theirs, so the certificate has to come from them"}, },
  { t:"Malpractice certificate of insurance", d:"Cigna recommends at least $1,000,000 per occurrence and $3,000,000 aggregate. Other payers are usually in the same range.", c:"v",  needs:{who:PEOPLE.finance, what:"you need the current certificate of insurance before you can file"}, },
  { t:"Signed W-9 for the entity and the clinician's signed contractor agreement", d:"Clinicians join under a contractor agreement; you use their licences to add them to the group's payer contracts.", c:"t",  needs:{who:PEOPLE.signatory, what:"the W-9 is signed for the entity and the contractor agreement needs the clinician too"}, },
  { t:"CV with no unexplained gaps over six months", d:"Cigna explicitly asks for five years of work history with explanations for gaps longer than six months.", c:"v",  needs:{who:PEOPLE.clinician, what:"they have to account for any gap longer than six months themselves"}, }
];

/* ---------- Step builders ---------- */

function medicareSteps(code, track) {
  const S = STATES[code], mac = MACS[S.mac], ent = entityFor(code);
  const groupSteps = [
    { t:`First — check whether you actually need a ${S.n} enrollment at all`, d:`Medicare enrollment follows where the clinician or the group is physically located, NOT where the patient lives. Providers are not required to enroll in every state where a beneficiary resides. If the clinician sits in another state and reassigns to a group enrolled there, you may need nothing in ${S.n}. Settle this before doing anything else — it is the biggest source of wasted work.`, c:"v", link:"https://www.cms.gov/files/document/understanding-telehealth-enrollment.pdf", linkLabel:"CMS — Understanding Telehealth Enrollment" },
    { t:`Confirm ${ent.short} is not already enrolled in ${S.n}`, d:`Sign in to PECOS and check existing enrollments for the group. Enrollments are listed alphabetically by state. If there is already an approved record for ${S.n}, skip to the "adding a clinician" track — do not file a new initial enrollment.`, c:"t", link:"https://pecos.cms.hhs.gov/", linkLabel:"PECOS" },
    { t:"Set up CMS I&A access and connect the clinician", d:'In the CMS Identity & Access Management System open My Connections, pick the right entity, use Quick Find Provider to search the clinician by NPI, add their email so they get the notification, and submit. The clinician must ACCEPT the connection request before they appear in PECOS. This is the step that most often silently blocks everything downstream.', c:"t", link:"https://nppes.cms.hhs.gov/IAWeb/", linkLabel:"CMS I&A",  needs:{who:PEOPLE.clinician, what:"they must ACCEPT the connection request — nothing downstream works until they do"}, },
    { t:`File the organizational enrollment (CMS-855B) for ${ent.short} in ${S.n}`, d:`You need BOTH an organizational (group) enrollment and individual enrollments underneath it — a group contract with the state, then your individuals enrolled under that group. Start the organizational application in PECOS, pick ${S.n}, and set the supplier type to <b>Clinic/Group Practice</b>. ${mac.name} (${S.jur}) is the contractor that will process it.`, c:"t", link:mac.url, linkLabel:mac.name,  needs:{who:PEOPLE.ao, what:"the organizational application is signed by the Authorized Official"}, },
    { t:`Enter a practice address inside ${S.n} — and know your options`, d:`The 855B asks for a physical location, not a mailing address. If ${ent.short} has no office in ${S.n}, you have two documented routes: a co-working space with rentable office space is an acceptable practice location, or — for a virtual-only group — list the CLINICIAN'S HOME ADDRESS as the group's practice location. Set the location type to "Business Office for Administrative/Telehealth Use Only" (or "Home Office...") so it is not published on Care Compare. This is what the team's Nevada attempt was missing.`, c:"v", link:"https://med.noridianmedicare.com/web/jeb/enrollment/complex-specialties/telehealth", linkLabel:"MAC telehealth enrollment guidance",  needs:{who:PEOPLE.clinician, what:"if you use their home address as the practice location, they have to agree to it first"}, },
    { t:"Submit CMS-588 for electronic funds transfer", d:"Include a voided check or a bank letter confirming the account. Medicare will not pay the group until EFT is on file.", c:"v",  needs:{who:PEOPLE.finance, what:"it needs the bank details and a voided check or bank letter, signed by the Authorized Official"}, },
    { t:"Submit CMS-460 if the group is participating", d:"The participation agreement sets whether the group accepts assignment. Confirm with your billing lead which way the group files.", c:"x",  needs:{who:PEOPLE.ao, what:"the participation agreement is the Authorized Official's signature"}, },
    { t:"Wait for the PTAN, then record it", d:"The MAC issues a PTAN for the group in that state. You need it before any clinician can reassign benefits to the group there.", c:"x" }
  ];
  const addSteps = [
    { t:"Confirm the clinician has accepted the I&A connection", d:'Open My Connections in CMS I&A. If the request is still pending, the clinician will not appear in PECOS and nothing below will work. Chase the acceptance first.', c:"t", link:"https://nppes.cms.hhs.gov/IAWeb/", linkLabel:"CMS I&A",  needs:{who:PEOPLE.clinician, what:"chase the acceptance — they have to action it, you cannot"}, },
    { t:`Check the clinician's existing enrollments in ${S.n}`, d:`In PECOS open My Associates, find the clinician, and select View Enrollments. Look for an existing ${S.n} record. Watch the status: APPROVED is good; DEACTIVATED usually means no claims were submitted in the required period and needs reactivation, not a fresh application; DENIED needs the denial reason resolved first.`, c:"t", link:"https://pecos.cms.hhs.gov/", linkLabel:"PECOS" },
    { t:`File CMS-855I if the clinician has no ${S.n} enrollment`, d:`In PECOS, create an initial enrollment application. Create an initial application ONLY if they are enrolling in Medicare for the first time, enrolling in a new state, or enrolling with a new specialty. If you are responding to a revalidation request, do NOT create an initial application — open the existing record instead.`, c:"t" },
    { t:`File CMS-855R to reassign benefits to ${ent.short}`, d:`Open the clinician's ${S.n} enrollment, choose Reassignment, then Add. Enter the effective date, the entity's legal business name, its TIN and its Type 2 NPI. Getting the entity wrong here is the most common correction.`, c:"t" },
    { t:"Complete the Contact Person topic", d:"Put the current in-house credentialing contact on the application. If an old vendor's contact is still listed, delete it by entering a termination date.", c:"t" },
    { t:"Handle the signature documents", d:'Under Required and/or Supporting Documentation you will see the Authorization Statement for Reassignment of Medicare Benefits. It must be e-signed or uploaded — signed certification statements can no longer be mailed.', c:"t" },
    { t:"Run the error check, then Begin Submission", d:"The Begin Submission button only enables once all topics are complete and no errors remain. Use the Error/Warning Check tab to see what is outstanding.", c:"t" },
    { t:"Set the signature method for every signer", d:"On Manage Signatures choose Electronic or Upload for each signer — the Authorized Official and the practitioner. Electronic sends each of them a PIN by email. Enter and confirm the email addresses carefully; a typo here means the application sits unsigned.", c:"t",  needs:{who:PEOPLE.ao, what:"BOTH the Authorized Official and the clinician e-sign, each from a PIN emailed to them"}, },
    { t:"Save the Tracking ID and the receipt", d:"Print the submission confirmation. The application is not complete until the MAC receives fully signed documentation. Add customerservice-donotreply@cms.hhs.gov to the safe-sender list so status emails arrive.", c:"t" }
  ];
  return track === "new" ? groupSteps.concat(addSteps) : addSteps;
}

function aetnaSteps(code, track) {
  const ent = entityFor(code);
  const base = [
    { t:"Make sure CAQH is attested and Aetna is authorized", d:"Aetna pulls the credentialing application from CAQH ProView. If Aetna is not designated as an authorized health plan, Aetna cannot see the profile and the request stalls.", c:"v", link:"https://proview.caqh.org/", linkLabel:"CAQH Provider Data Portal",  needs:{who:PEOPLE.clinician, what:"the attestation and the Aetna authorization are theirs to make"}, },
    { t:"Submit the request to join through Aetna's own form", d:"Use the medical and behavioural health request form. Do NOT try to do this in Availity — Availity is for providers who are already in network, for claims, eligibility and authorizations.", c:"v", link:"https://extaz-oci.aetna.com/pocui/join-the-aetna-network", linkLabel:"Request to join the Aetna network" },
    { t:"File the right application type", d:`Individual physicians and providers use an NPI Type 1 application, and each clinician in a group needs their own. Group requests submitted as NPI Type 1 applications are automatically denied — for ${ent.short} as an organization, use the group path.`, c:"v" },
    { t:"Wait for the network-need review", d:"Aetna first decides whether it needs your services in that area, and whether contracting and credentialing are required. Aetna can decline at this stage before credentialing ever starts.", c:"v" },
    { t:"Credentialing, then contract finalization", d:"Credentialing happens after contracting. When it completes, Aetna finalizes the contract and sends welcome materials.", c:"v",  needs:{who:PEOPLE.signatory, what:"the contract comes back to the entity to be signed"}, }
  ];
  if (track === "new") {
    base.unshift({ t:`Confirm whether ${ent.short} already holds an Aetna contract covering ${STATES[code].n}`, d:"If the entity has no contract in this state, the organizational contract has to come first — an individual request against a non-existent group contract goes nowhere.", c:"x" });
  }
  return base;
}

function cignaSteps(code, track) {
  const ent = entityFor(code);
  const base = [
    { t:"Call Cigna Provider Services first", d:"Ring 1 (800) 882-4462 and choose the credentialing option. You will usually find out on that call whether the clinician meets the basic guidelines — before you spend time on paperwork. Cigna then emails an application packet.", c:"v" },
    { t:"Authorize Cigna on CAQH and check the profile status", d:'Cigna pulls the profile electronically. The status must read "Initial Profile Complete" or "Re-attestation", and the data must be current. Cigna does not accept paper packets for most provider types.', c:"v", link:"https://proview.caqh.org/", linkLabel:"CAQH Provider Data Portal",  needs:{who:PEOPLE.clinician, what:"they attest and authorize Cigna; you cannot do it for them"}, },
    { t:"Assemble the required documents", d:"Valid unrestricted state licence; DEA certificate for each practising state; CDS certificate if the state requires one; board certification; education and training; five years of work history with gaps over six months explained; prior sanctions disclosed; malpractice cover of at least $1M per occurrence / $3M aggregate.", c:"v",  needs:{who:PEOPLE.clinician, what:"licence, DEA, board certification, work history and sanctions disclosure all come from them"}, },
    { t:"Resolve the hospital privileges requirement", d:"Cigna expects good standing on the medical staff at a participating hospital. For a telehealth group this often does not apply — submit the Hospital Coverage Agreement form instead, by fax to 1 (877) 391-8228.", c:"v", link:"https://www.cigna.com/static/www-cigna-com/docs/health-care-providers/Hospital_Coverage_Agreement_Form_Feb_2018.pdf", linkLabel:"Hospital Coverage Agreement form",  needs:{who:PEOPLE.clinician, what:"the Hospital Coverage Agreement form carries their signature"}, },
    { t:"Track the application", d:"Credentialing typically runs 45 to 60 days. For status, email PSSCentral@Cigna.com or call 1 (800) 882-4462 and include the full name and TIN. Once approved, details usually load into directories and claim systems within 10 business days.", c:"v" }
  ];
  if (track === "new") {
    base.unshift({ t:`Ask about the group contract for ${ent.short} in ${STATES[code].n}`, d:"Raise this on the same first phone call. Cigna's regional contracting team handles the organizational agreement; the individual credentialing runs underneath it.", c:"x" });
  }
  return base;
}

function uhcSteps(code, track) {
  const S = STATES[code], ent = entityFor(code);
  const certify = S.uhc === "certify";
  const platform = certify
    ? { name:"CertifyOS", url:"https://provider-portal.certifyos.com/join/uhc" }
    : { name:"Onboard Pro", url:"https://onboard-pro.uhcprovider.com/" };
  const base = [
    { t:"Have a One Healthcare ID ready", d:"Onboard Pro sits inside the UnitedHealthcare Provider Portal and needs a One Healthcare ID to sign in. Register first if you do not have one.", c:"v", link:"https://onboard-pro.uhcprovider.com/", linkLabel:"Onboard Pro" },
    { t: certify ? `Confirm the platform for ${S.n} — CertifyOS or Onboard Pro` : `Use Onboard Pro for ${S.n}`,
      d: certify
        ? `${S.n} is one of five states that route to CertifyOS instead of Onboard Pro (the others are Alabama, Montana, North Dakota, South Dakota and Wyoming). IMPORTANT EXCEPTION: virtual-only and multistate providers use Onboard Pro regardless of location — for a telehealth group that almost always means Onboard Pro. Confirm which applies before you file.`
        : `${S.n} routes to Onboard Pro. Virtual-only and multistate providers use Onboard Pro regardless of location, which fits a telehealth group.`,
      c:"v", link:platform.url, linkLabel:platform.name },
    { t:"Gather what the tool will ask for", d:"One Healthcare ID, licensing and certification details, NPI, W-9, work and education history, proof of insurance (liability face sheet), and the CAQH/DataSpring registration ID with UnitedHealthcare authorized to view it.", c:"v",  needs:{who:PEOPLE.clinician, what:"the CAQH/DataSpring ID, licensing details and insurance face sheet come from them"}, },
    { t: track === "new" ? `Request network participation for ${ent.short}` : "Submit the request to join the existing group contract",
      d: track === "new"
        ? `Onboard Pro takes you from the initial request through credentialing and into contracting. Track progress on the dashboard, which shows projected dates.`
        : `Choose the path for adding a provider under an existing group contract. If approved, the clinician is added to the group contract and tax ID with no second request needed.`,
      c:"v" },
    { t:"Consider a bulk submission for several clinicians or states at once", d:"Onboard Pro supports bulk credentialing submissions of up to 50 providers and up to 10 states per submission, covering both single-state and multistate requests. This is the fastest route when onboarding a cohort.", c:"v" },
    { t:"Allow for the timeline", d:"Credentialing generally takes up to 45 calendar days or more from a complete application. A contract may arrive within 5 business days of the request, but receiving it does not confirm approval. Allow up to 60 days after approval and signature for the contract to load. Clinicians cannot see members in network until credentialing AND contracting are both complete.", c:"v" }
  ];
  return base;
}

function anthemSteps(code, track) {
  const S = STATES[code], ent = entityFor(code);
  if (S.anthem) {
    return [
      { t:"Confirm the Availity user has the Provider Enrollment role", d:"Organization administrators normally get access automatically; everyone else must be granted the Provider Enrollment role by an administrator. Without it the menu item simply will not appear.", c:"v", link:"https://www.availity.com/", linkLabel:"Availity Essentials",  needs:{who:PEOPLE.availity, what:"only an organization administrator can grant the Provider Enrollment role"}, },
      { t:"Make sure CAQH is attested and Anthem is authorized", d:"Anthem pulls practitioner data from CAQH. An un-attested profile stalls the application.", c:"v", link:"https://proview.caqh.org/", linkLabel:"CAQH Provider Data Portal",  needs:{who:PEOPLE.clinician, what:"they attest and authorize Anthem on their own profile"}, },
      { t:"Open Digital Provider Enrollment in Availity", d:`Availity Essentials is Anthem's primary and sole application route for provider enrollment. Navigate: Payer Spaces → the Anthem tile → Applications → Provider Enrollment. Menu labels vary slightly by state.`, c:"v", link:"https://www.availity.com/", linkLabel:"Availity Essentials" },
      { t:"Check the provider type is supported", d:"Digital Provider Enrollment covers professional practitioners. Facility, ancillary and institutional providers follow a separate Availity flow, and Anthem does not support every provider type digitally — unsupported types are directed to an alternate method.", c:"v" },
      { t: track === "new" ? `Request the group contract for ${ent.short} in ${S.n} first` : `Add the clinician under the existing ${ent.short} contract`,
        d: track === "new"
          ? `${S.bcbs} is the plan for ${S.n}. The organizational contract has to exist before individual practitioners can be loaded under it.`
          : `${S.bcbs} is the plan for ${S.n}. Submit the practitioner against the existing group contract and TIN.`,
        c:"x" },
      { t:"Allow for the timeline and chase it", d:"Published credentialing timelines for Anthem vary widely by state — guides cite anywhere from 45 to 120 days. Availity client services is on 800-282-4548.", c:"x" }
    ];
  }
  return [
    { t:`${S.n} is NOT an Anthem state — do not use the Anthem route`, d:`The Blue plan here is ${S.bcbs}, an independent licensee. Availity's Anthem tile will not help you. Go to that plan's own provider site for its join-the-network process.`, c:"v", link:"https://www.bcbs.com/member-services/find-my-bcbs-company", linkLabel:"Find the local Blue plan" },
    { t:"Check whether that plan uses Availity at all", d:"Several independent Blue plans do use Availity as their provider portal, but with their own tile and their own enrollment flow — and others use a completely separate portal. Check the plan's provider page before assuming.", c:"x" },
    { t:"Make sure CAQH is attested and the plan is authorized", d:"Nearly every Blue plan pulls credentialing data from CAQH. Authorize the specific plan, not just Anthem.", c:"v", link:"https://proview.caqh.org/", linkLabel:"CAQH Provider Data Portal" },
    { t: track === "new" ? `Request the group contract for ${ent.short} first` : `Add the clinician under the existing ${ent.short} contract`,
      d:`Confirm with ${S.bcbs} whether a group contract already exists for the entity in ${S.n}. The organizational agreement must come first.`, c:"x" },
    { t:"Ask about BlueCard before opening a new application", d:"Blue plans participate in BlueCard, which lets a provider contracted with their local Blue plan serve members of other Blue plans. That does NOT replace contracting in a state where you have a physical practice presence, but it is worth confirming what the local plan says for a telehealth group before duplicating work.", c:"x" }
  ];
}

const STEP_BUILDERS = { medicare: medicareSteps, aetna: aetnaSteps, cigna: cignaSteps, uhc: uhcSteps, anthem: anthemSteps };

function buildPlan(code, payerKey, track) {
  const steps = STEP_BUILDERS[payerKey](code, track);
  /* Commercial payers are subject to state-designated credentialing forms.
     Medicare is federal and unaffected. */
  if (payerKey !== "medicare") {
    const ca = credAppFor(code);
    if (ca) {
      steps.unshift({
        t: `${STATES[code].n}: ${ca.label}`,
        d: ca.d, c: ca.c, link: ca.link, linkLabel: ca.linkLabel
      });
    }
  }
  return steps;
}
