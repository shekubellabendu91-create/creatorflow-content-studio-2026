(() => {
  'use strict';

  const platformNames = Object.freeze({
    tiktok: 'TikTok',
    instagram: 'Instagram Reels',
    youtube: 'YouTube Shorts',
    facebook: 'Facebook Reels'
  });

  const platformHashtags = Object.freeze({
    tiktok: '#tiktok',
    instagram: '#instagramreels',
    youtube: '#youtubeshorts',
    facebook: '#facebookreels'
  });

  const toneNames = Object.freeze({
    bold: 'bold',
    friendly: 'friendly',
    educational: 'educational',
    motivational: 'motivational'
  });

  function cleanTopic(value) {
    return String(value ?? '').replace(/[\u0000-\u001F\u007F]/g, ' ').trim().replace(/\s+/g, ' ');
  }

  function validateTopic(value) {
    const topic = cleanTopic(value);
    if (!topic) throw new TypeError('A topic is required to generate content.');
    if (topic.length > 200) throw new RangeError('Please keep the topic to 200 characters or fewer.');
    return topic;
  }

  function topicHashtag(topic) {
    const slug = cleanTopic(topic)
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu);
    return `#${(slug || []).slice(0, 4).join('') || 'content'}`;
  }

  const toneTemplates = Object.freeze({
    bold: [
      {
        hook: (topic) => `Stop scrolling: here's what you need to know about ${topic}.`,
        steps: (topic) => [`First, stop overcomplicating ${topic}. Focus on the one thing that matters most.`, 'Next, take a practical step and pay attention to what works.', 'Finally, repeat what works and improve one detail at a time.'],
        caption: (topic) => `No more guesswork. Start making smarter moves with ${topic}. Save this and put one idea into action.`,
        cta: (topic) => `Follow for straight-to-the-point ideas about ${topic}. Share this with someone ready to take action.`
      },
      {
        hook: (topic) => `The mistake people make with ${topic}? Making it harder than it needs to be.`,
        steps: (topic) => [`Get clear on the result you want from ${topic}.`, 'Choose one useful action instead of trying everything at once.', 'Review your progress and adjust your next move.'],
        caption: (topic) => `Keep it simple, stay consistent, and make ${topic} work for you. Which step will you try first?`,
        cta: (topic) => `Comment with your biggest question about ${topic}, and follow for more practical breakdowns.`
      },
      {
        hook: (topic) => `Before you give up on ${topic}, try this simple approach.`,
        steps: (topic) => [`Identify the biggest challenge you face with ${topic}.`, 'Break that challenge into a smaller task you can complete today.', 'Build momentum by taking the next small step tomorrow.'],
        caption: (topic) => `Progress beats perfection. Take one clear step forward with ${topic} today.`,
        cta: (topic) => `Save this reminder and follow for more actionable content on ${topic}.`
      }
    ],
    friendly: [
      {
        hook: (topic) => `Let's talk about ${topic} in a simple way.`,
        steps: (topic) => [`Start with what you already know about ${topic}.`, 'Pick one small idea that feels manageable and give it a try.', 'Keep learning as you go; you do not have to get everything right at once.'],
        caption: (topic) => `A little progress can go a long way. Here is a friendly reminder to keep exploring ${topic}. Save this for later.`,
        cta: (topic) => `What has your experience with ${topic} been like? Share below and follow for more helpful ideas.`
      },
      {
        hook: (topic) => `If ${topic} feels confusing, let's make it easier together.`,
        steps: (topic) => [`Take a moment to define what ${topic} means for your goal.`, 'Choose one tip you can test without putting pressure on yourself.', 'Notice what you learn and build from there.'],
        caption: (topic) => `You can learn one step at a time. Let this be your starting point for ${topic}.`,
        cta: (topic) => `Send this to a friend who is learning about ${topic}, and follow for more.`
      },
      {
        hook: (topic) => `Here is one easy way to get started with ${topic}.`,
        steps: (topic) => [`Write down the main thing you want to understand about ${topic}.`, 'Find one reliable tip and put it into practice.', 'Give yourself time to learn, then decide what to try next.'],
        caption: (topic) => `Small steps count. Keep this guide handy as you explore ${topic}.`,
        cta: (topic) => `Tell me which part of ${topic} you want explained next, and follow along.`
      }
    ],
    educational: [
      {
        hook: (topic) => `Here's a simple breakdown of ${topic}.`,
        steps: (topic) => [`Define the key idea: understand what ${topic} involves and why it matters.`, 'Apply it: identify one example or action that demonstrates the idea.', 'Review it: check the result and note what you would change next time.'],
        caption: (topic) => `Quick learning note: understand the concept, apply one practical example, and review the result. Keep learning about ${topic}.`,
        cta: (topic) => `Save this mini-guide, ask a question about ${topic}, and follow for more explainers.`
      },
      {
        hook: (topic) => `Three points that make ${topic} easier to understand.`,
        steps: (topic) => [`The basics: begin with the main terms and principles behind ${topic}.`, 'The application: connect the idea to a real, everyday example.', 'The review: check trustworthy information and update your understanding when needed.'],
        caption: (topic) => `Remember these three stages when studying ${topic}: learn the basics, apply them, and review what you discover.`,
        cta: (topic) => `Which of these points should I explain in more detail? Follow for clear learning content about ${topic}.`
      },
      {
        hook: (topic) => `New to ${topic}? Start with these three practical questions.`,
        steps: (topic) => [`What is ${topic}, and what problem or goal does it relate to?`, 'What evidence or example helps explain it?', 'What is one safe, realistic way to apply what you have learned?'],
        caption: (topic) => `Good learning starts with good questions. Use these prompts to explore ${topic} more carefully.`,
        cta: (topic) => `Share this with a learner and follow for more step-by-step explainers on ${topic}.`
      }
    ],
    motivational: [
      {
        hook: (topic) => `You can make real progress with ${topic}—start here.`,
        steps: (topic) => [`Choose one meaningful goal connected to ${topic}.`, 'Take a small action today, even if it is not perfect.', 'Stay consistent, learn from setbacks, and celebrate honest progress.'],
        caption: (topic) => `You do not need a perfect start. One focused step can move you forward with ${topic}.`,
        cta: (topic) => `Comment with the step you are taking today, and follow for more encouragement about ${topic}.`
      },
      {
        hook: (topic) => `Your next small step could change how you approach ${topic}.`,
        steps: (topic) => [`Decide why ${topic} matters to you.`, 'Set a realistic action you can complete today.', 'Return to your goal tomorrow and keep building steadily.'],
        caption: (topic) => `Keep showing up for your goals. Small, consistent actions matter when working on ${topic}.`,
        cta: (topic) => `Save this for a day when you need a reminder, and share your goal below.`
      },
      {
        hook: (topic) => `Do not wait for the perfect moment to begin learning about ${topic}.`,
        steps: (topic) => [`Start with the knowledge and resources you have for ${topic}.`, 'Focus on improvement rather than comparing your progress with others.', 'Keep your next step clear, achievable, and consistent.'],
        caption: (topic) => `Start where you are. Keep learning, keep improving, and give yourself room to grow with ${topic}.`,
        cta: (topic) => `Tag someone who is working toward a goal, and follow for more positive, practical reminders.`
      }
    ]
  });

  function buildContent(rawTopic, platform, tone, variantIndex = 0) {
    const topic = validateTopic(rawTopic);
    const platformName = platformNames[platform] || 'short-form video';
    const selectedTone = toneTemplates[tone] ? tone : 'friendly';
    const templates = toneTemplates[selectedTone];
    const safeIndex = Number.isFinite(variantIndex) ? Math.abs(Math.trunc(variantIndex)) : 0;
    const template = templates[safeIndex % templates.length];
    const steps = template.steps(topic);
    const hook = template.hook(topic);
    const sceneGuidance = [
      `OPEN (0–5 sec): Say the hook directly to camera. Put the key phrase “${topic}” on screen and use a quick visual that makes viewers want to keep watching.`,
      `POINT 1 (5–18 sec): ${steps[0]} Explain it in your own words, then show one simple everyday example. Add a close-up, screen recording, or relevant supporting shot.`,
      `POINT 2 (18–32 sec): ${steps[1]} Demonstrate the action instead of only describing it. Use a short on-screen label to make the main lesson easy to remember.`,
      `POINT 3 (32–46 sec): ${steps[2]} Give viewers one realistic next step they can try. Avoid promising guaranteed results or inventing statistics.`,
      `CLOSE (46–55 sec): Summarize the main takeaway in one sentence, then deliver the call to action clearly.`
    ];
    const script = `VIDEO LENGTH: approximately 45–55 seconds
FORMAT: For ${platformName}
DELIVERY: ${toneNames[selectedTone]} and conversational

VOICEOVER SCRIPT
[OPEN]
${hook}

[EXPLAIN]
Let's make this practical. Start by understanding the situation and what you want to achieve with ${topic}. You do not need to do everything at once; focus on one useful improvement.

[THREE PRACTICAL POINTS]
1. ${steps[0]}
2. ${steps[1]}
3. ${steps[2]}

[WRAP-UP]
The key is to choose one step, put it into practice, and learn from the result. Keep it realistic and make the next improvement when you are ready.

SCENE-BY-SCENE SHOOTING PLAN
${sceneGuidance.map((line, index) => `${index + 1}. ${line}`).join('\\n')}

EDITING NOTES
Use clear subtitles, remove long pauses, change the visual every few seconds, keep background music lower than the voice, and finish with a readable end card.`;
    const caption = `${template.caption(topic)}
In this video: the key idea, three practical points, and one realistic next step. Save this post so you can come back to it, and share it with someone who may find it useful.

#${toneNames[selectedTone]}`;
    const hashtags = [platformHashtags[platform] || '#content', '#creator', '#contentcreator', topicHashtag(topic), '#contenttips', '#creatortips', '#socialmediatips', '#reelsideas', '#shortformvideo', '#contentstrategy'].join(' ');

    return {
      hook: template.hook(topic),
      script,
      caption,
      cta: template.cta(topic),
      hashtags
    };
  }

  const api = Object.freeze({ cleanTopic, validateTopic, topicHashtag, buildContent });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.CreatorFlowContent = api;
})();