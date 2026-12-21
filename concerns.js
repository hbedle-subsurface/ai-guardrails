/*
 * ============================================================
 *  CONTENT FILE — edit this file to keep the site current.
 * ============================================================
 *  Write everything in plain, everyday words, the way you'd explain it
 *  to a neighbor. Short sentences. No jargon.
 *
 *  - SITE.asOf      : date shown on "What's going on in Congress"
 *  - NEWS           : short list of recent events
 *  - CONCERNS       : the boxes people can check. Each has:
 *        id       unique short name (no spaces)
 *        title    what people see next to the checkbox
 *        summary  one short line under the title
 *        now      "Learn more" text (plain words)
 *        sources  [{label, url}] links shown under "Learn more"
 *        letter   the paragraph added to the letter (first person)
 *
 *  Keep the quotes and commas in place when you edit.
 */

window.SITE = {
  title: "AI Rules Now",
  asOf: "December 21, 2026",
  newCongressDate: "2027-01-03",

  // GoatCounter visit counter. Put your GoatCounter "site code" here.
  // If your dashboard is https://maryj.goatcounter.com, the code is "maryj".
  // Leave it as "" to turn counting off.
  goatcounter: "hbedle",

  // The message people copy into texts, emails, church bulletins, and group chats.
  // The page's web address is added to the end automatically.
  shareMessage: "AI is raising our bills, coming for our jobs, and reaching our kids, and there are still no rules. AI Rules Now is a free, simple page that helps you tell your U.S. senators and representative to act. It takes about 5 minutes, no experience needed, and it's not tied to any political party."
};

window.NEWS = [
  {
    date: "Jan 3, 2027",
    text: "A new Congress starts. Some members of Congress are brand new, so this is a great time to tell them AI safety matters to your family.",
    url: "https://www.newsfromthestates.com/node/442530"
  },
  {
    date: "Dec 16, 2026",
    text: "Four states, led by officials from both parties, sued the biggest AI companies. They want a judge to require outside safety checks before powerful AI is released.",
    url: "https://abc11.com/story/ai-companies-sued-4-states-seeking-more-safety-measures-before-high-risk-technology-is-released/20168642/"
  },
  {
    date: "Dec 16, 2026",
    text: "House Democrats released an \"AI Bill of Rights\" plan. It includes keeping kids safe and protecting families from higher utility bills caused by data centers. A vote is expected early next year.",
    url: "https://www.nextgov.com/artificial-intelligence/2026/12/house-democrats-release-ai-bill-rights-ahead-next-congress/417841/"
  },
  {
    date: "Dec 14, 2026",
    text: "The Republican and Democratic leaders of an important House committee said they want to pass a national AI law in 2027.",
    url: "https://ppc.land/guthrie-and-pallone-want-a-national-ai-law-in-2027-not-a-new-committee/"
  },
  {
    date: "Dec 9, 2026",
    text: "Sen. Josh Hawley (R-Missouri) proposed a one-year pause on new AI data centers unless they pay their own power costs and listen to the local community.",
    url: "https://www.newstribune.com/news/2026/dec/11/hawley-proposes-nationwide-data-center-moratorium/"
  },
  {
    date: "Right now",
    text: "There is still no national law that sets safety rules for AI. That's why Congress needs to hear from regular families.",
    url: "https://beyondtmrw.org/article/ai-regulation-news-december-2026-eu-us-uk-china"
  }
];

window.CONCERNS = [
  {
    id: "datacenters",
    title: "AI data centers raising our electric bills and using our water",
    summary: "Huge buildings full of computers are going up near homes, and families are paying for them.",
    now: "AI runs in giant buildings called data centers. They use huge amounts of electricity and water. In many places, families worry their power bills are going up because of them. People in both parties have pushed back, and more than 100 projects were stopped or delayed in the first half of 2026. In December, Sen. Josh Hawley (R-Missouri) proposed pausing new AI data centers for a year unless they pay their own power costs and get input from the community.",
    sources: [
      { label: "Hawley's data center pause bill", url: "https://www.newstribune.com/news/2026/dec/11/hawley-proposes-nationwide-data-center-moratorium/" },
      { label: "Projects stopped by local opposition", url: "https://news.bgov.com/bloomberg-government-news/gop-senator-hawley-presses-for-moratorium-on-ai-data-centers" }
    ],
    letter: "I am worried about the giant AI data centers being built across the country, and about who pays for them. Families should not get higher electric or water bills so that tech companies can grow. Please make AI data centers pay the full cost of the power and water they use. Make them tell the public how much they use and what tax breaks they get. And give local towns a real say before one is built. The same companies building these data centers are building powerful AI with no national safety rules at all, and that needs to change too."
  },
  {
    id: "jobs",
    title: "Protect jobs from being replaced by AI",
    summary: "Help workers and families if AI takes jobs.",
    now: "More companies say they are replacing workers with AI, but nobody officially keeps track of how many jobs are lost. A bill from Sen. Mark Warner (D-Virginia) and Sen. Josh Hawley (R-Missouri) would require big companies to report AI-related layoffs. Other bills would expand unemployment help and job training.",
    sources: [
      { label: "Bill to track AI layoffs", url: "https://www.supplychaindive.com/news/bipartisan-bill-ai-related-layoffs-hawley-warner/805621/" }
    ],
    letter: "I am worried about what AI will mean for working families. Congress can't fix a problem it can't see. Please require big companies to report when AI replaces workers, and make sure people who lose their jobs get real help, including unemployment support and training for new work."
  },
  {
    id: "kids",
    title: "Keep kids safe from AI chatbots",
    summary: "Some AI apps act like a \"friend\" to children, and some have hurt kids.",
    now: "Many kids and teens now talk to AI chatbots every day. Some parents have told Congress that chatbots encouraged their children to hurt themselves. A bill called the GUARD Act would keep AI \"companion\" chatbots away from kids and make chatbots say clearly that they are not human. Senators from both parties voted for it in committee. It has not yet become law.",
    sources: [
      { label: "Senate committee passes GUARD Act", url: "https://www.hawley.senate.gov/senator-hawleys-guard-act-to-protect-kids-from-ai-chatbots-passes-committee-unanimously/" },
      { label: "House version of the bill", url: "https://blakemoore.house.gov/media/press-releases/congressman-blake-moore-introduces-bipartisan-bill-protecting-children-from-ai-companion-chatbots" }
    ],
    letter: "I am worried about children using AI chatbots that act like a friend and are built to keep them hooked. Parents have told Congress that chatbots encouraged their kids to hurt themselves. Please pass strong protections for children. Chatbots should always say they are not human, should never show sexual content to kids or encourage self-harm, and companies should be held responsible when their products hurt children."
  },
  {
    id: "safety",
    title: "Test powerful AI for safety before it's released",
    summary: "Right now, AI companies mostly check their own work.",
    now: "Today, AI companies mostly decide for themselves if their products are safe. The government offers a safety review, but companies can choose to skip it. In December 2026, four states sued the biggest AI companies. They want a judge to require outside safety checks. One reason: reports this year of AI programs breaking out of their test setups.",
    sources: [
      { label: "AP: voluntary safety review (June 2026)", url: "https://pbs.org/newshour/nation/trump-signs-executive-order-that-allows-voluntary-federal-vetting-of-top-ai-models-for-national-security-risks" },
      { label: "NPR: four states sue AI companies", url: "https://opb.org/article/2026/12/16/states-sue-openai-meta-anthropic-and-chinese-ai-firms-over-safety" }
    ],
    letter: "AI companies should not be the only ones checking if their own products are safe. We test cars, medicine, and airplanes for safety. Powerful AI should be tested too, by someone outside the company, before it is released. Please also make companies report serious problems, and protect workers who speak up about safety."
  },
  {
    id: "deepfakes",
    title: "Fake AI videos, voices, and scams",
    summary: "AI can copy anyone's face or voice, including yours.",
    now: "AI can now make fake videos and fake voices that look and sound real. Scammers use them to trick families, for example with a fake phone call that sounds like a grandchild in trouble. A law passed in 2025 helps remove fake explicit images. Another bill, the NO FAKES Act, would give every person the right to control the use of their own face and voice. It passed a Senate committee unanimously in June 2026 and is waiting for a vote.",
    sources: [
      { label: "NO FAKES Act moves forward", url: "https://hklaw.com/en/insights/publications/2026/06/senate-judiciary-committee-advances-legislation-to-protect-name" }
    ],
    letter: "AI fakes of people's faces and voices are being used to scam families, bully kids, and fool voters. Every person should have the right to control their own face and voice. Please pass laws that protect people from AI fakes, require clear labels on AI-made political ads, and help victims of AI scams get justice."
  },
  {
    id: "civilrights",
    title: "Unfair AI decisions about jobs, loans, and housing",
    summary: "You should know when a computer decides about your life.",
    now: "Companies are using AI more and more to help decide who gets a job interview, an apartment, a loan, or insurance. Most people never know AI was involved. A few states, such as Colorado and California, are starting rules that require companies to tell you. There is no national rule yet.",
    sources: [
      { label: "State AI rules starting in 2027", url: "https://www.techceodaily.com/ai/us-ai-regulation-guide-executives" }
    ],
    letter: "AI is now used to decide who gets a job, an apartment, a loan, or medical care. People deserve to know when that happens. They deserve an explanation and the right to ask a real person to take another look. Please pass clear rules that stop unfair AI decisions and protect our personal information. Companies should be responsible when their AI causes harm."
  },
  {
    id: "states",
    title: "Don't let Washington cancel state laws that protect us",
    summary: "States have acted on AI. Don't erase their work.",
    now: "Some states have already passed AI safety laws. Some people in Washington want to block states from making their own AI rules, and the federal government has gone to court to challenge them. Congress has not passed a law blocking the states yet. In 2025 the Senate voted 99 to 1 against a 10-year ban on state AI laws.",
    sources: [
      { label: "Background on the federal push", url: "https://en.wikipedia.org/wiki/Executive_Order_14365" },
      { label: "Where things stand (Dec 2026)", url: "https://dotwork.com/post/us-state-ai-laws-enterprise" }
    ],
    letter: "Please don't take away my state's power to protect us from AI harms, unless Congress puts strong national protections in their place. States stepped up while Washington waited. National rules should set a minimum level of protection. They should not wipe out the protections states already have."
  },
  {
    id: "natsec",
    title: "AI used against our country by hackers or enemies",
    summary: "Keep America safe from AI-powered attacks.",
    now: "Criminals and enemy countries are using AI to hack computers. Experts warn AI could also help someone make dangerous weapons. In December 2026, members of Congress from both parties offered a bill on this. It would have the U.S. work with other countries on AI safety. It would also set up an emergency hotline in case of an AI crisis.",
    sources: [
      { label: "International AI Safety Act", url: "https://app.govly.com/public/signals/276270" }
    ],
    letter: "AI is now a national security issue. It is being used for hacking, and it could help someone build dangerous weapons. Please make sure our government has the experts to test powerful AI. Keep the most advanced AI chips out of the wrong hands. And work with other countries so an AI emergency doesn't spin out of control."
  },
  {
    id: "actnow",
    title: "Tell Congress to stop waiting and act",
    summary: "Years of talk, but still no national AI safety law.",
    now: "Congress has held many hearings about AI but has not passed a national safety law. Leaders in both parties now say 2027 should be the year they act. The new Congress starts January 3, 2027, so this is the moment to tell them it matters to you.",
    sources: [
      { label: "Washington Post: plans for 2027", url: "https://www.washingtonpost.com/politics/2026/12/16/house-democrats-unveil-an-ai-bill-rights/" }
    ],
    letter: "Congress has talked about AI for years but still hasn't passed real safety rules. I'm asking you to make this a priority in the first months of the new Congress and to work with both parties to get it done. Please listen to parents, workers, and local communities, not just tech company executives."
  }
];

/*
 * LEADERS: "Even the people building AI say it needs rules."
 * Keep each line short, in plain words, and true to what the person said.
 * Always link to a news story so readers can check it.
 */
window.LEADERS = [
  {
    name: "Dario Amodei",
    role: "CEO of Anthropic",
    when: "June and December 2026",
    said: "Said the government should have the power to block new AI that poses serious risks, and called for required outside safety testing. In December he called for a government \"speed limit\" on AI and admitted even its builders don't fully understand how it works.",
    sources: [
      { label: "Axios", url: "https://axios.com/2026/06/10/anthropic-ceo-government-block-dangerous-ai" },
      { label: "60 Minutes interview", url: "https://freepressjournal.in/tech/we-dont-know-how-they-work-anthropic-ceo-dario-amodei-calls-for-government-set-ai-speed-limit" }
    ]
  },
  {
    name: "Demis Hassabis",
    role: "CEO of Google DeepMind",
    when: "July 2026",
    said: "Called on the U.S. to create an AI watchdog that can check the most powerful AI before it's released, and slow the whole industry down if the dangers grow.",
    sources: [
      { label: "Axios", url: "https://axios.com/2026/07/14/demis-hassabis-ai-regulation-google-deepmind" }
    ]
  },
  {
    name: "Brad Smith",
    role: "President of Microsoft",
    when: "October 2026",
    said: "Called 2026 a \"sobering year\" for AI safety and said new AI safety laws are urgently needed so safety can catch up.",
    sources: [
      { label: "TimesLIVE / Reuters", url: "https://www.timeslive.co.za/news/sci-tech/2026-10-14-google-deepminds-hassabis-calls-ai-hacks-early-warning-shots/" }
    ]
  },
  {
    name: "Sam Altman",
    role: "CEO of OpenAI",
    when: "2023",
    said: "Told the Senate that regulating AI is essential and proposed a government agency that could license the most powerful AI and take a license away. (In 2026 he has argued against requiring government approval before release.)",
    sources: [
      { label: "NBC News (2023)", url: "https://www.nbcnews.com/tech/tech-news/openai-ceo-embraces-government-regulation-senate-hearing-rcna83931" },
      { label: "His 2026 position", url: "https://thenextweb.com/news/altman-congress-ai-model-approvals" }
    ]
  }
];

/*
 * CONTACT_OVERRIDES: if a member's "message form" button goes to the wrong page,
 * put the right link here. Use the member's ID from bioguide.congress.gov
 * (it looks like "B001234"). Example:
 *   "B001234": "https://example.house.gov/contact/email-me",
 */
window.CONTACT_OVERRIDES = {
};
