import type { DomainDefinition, DomainFeature } from "./types";

const features: DomainFeature[] = [
  {
    id: "profiles",
    name: "User profiles",
    patterns: [/\b(profiles?|profile pages?|avatars?|bio|display names?|usernames?)\b/i],
    detail:
      "Each user has a profile with a display name, photo, short bio, and their posts, with visibility controls.",
    need: "Present themselves and see who they are talking to",
  },
  {
    id: "posts",
    name: "Posts & feed",
    patterns: [/\b(posts?|posting|updates?|feed|timeline|share(?:d|s)? (?:a )?(?:post|update)|status updates?)\b/i],
    detail:
      "Users publish text and media posts, and see a feed of posts from the people they follow, newest first.",
    need: "Share updates and see what others posted",
    metric: { metric: "Posts created per week", detail: "Number of posts published by active users each week." },
  },
  {
    id: "follow-graph",
    name: "Follow or friend connections",
    patterns: [/\b(follow(?:ers?|ing)?|friends?|connections?|network|subscriptions?)\b/i],
    detail:
      "Users follow or connect with others, see follower and following counts, and can remove a connection at any time.",
    need: "Choose whose updates appear in their feed",
    metric: { metric: "Connections per active user", detail: "Average number of follows or friendships per active user." },
  },
  {
    id: "messaging",
    name: "Direct messaging",
    patterns: [/\b(messages?|messaging|direct messages?|dms?|chat|inbox)\b/i],
    detail: "Users send one-to-one messages with delivery status and the option to block a sender.",
    need: "Talk privately without leaving the app",
  },
  {
    id: "reactions",
    name: "Likes & comments",
    patterns: [/\b(likes?|reactions?|comments?|replies|upvotes?)\b/i],
    detail: "Users react to posts and leave threaded comments, with counts shown on each post.",
    need: "Respond to what others shared",
    metric: { metric: "Engagement rate", detail: "Share of feed views that result in a like or comment." },
  },
  {
    id: "notifications",
    name: "Activity notifications",
    patterns: [/\b(notif(?:y|ication|ications)|alerts?|mentions?|reminders?)\b/i],
    detail: "Users are notified about new followers, likes, comments, and messages, with controls over which ones.",
    need: "Know when someone interacts with their posts",
  },
  {
    id: "media",
    name: "Photo & media sharing",
    patterns: [/\b(photos?|images?|pictures?|videos?|media|upload (?:photos?|images?|videos?))\b/i],
    detail: "Users attach photos or short videos to posts, cropped and compressed before upload with size limits enforced.",
    need: "Share more than text",
  },
  {
    id: "moderation",
    name: "Moderation & reporting",
    patterns: [/\b(moderat\w*|report (?:a )?(?:post|user|content)|block(?:ing)?|ban(?:ning)?|abuse|safety|spam|community guidelines)\b/i],
    detail:
      "Users report posts or accounts and block others; moderators review a queue and remove content with an audit trail.",
    need: "Keep the community safe and respond to abuse reports",
  },
  {
    id: "groups",
    name: "Groups & communities",
    patterns: [/\b(groups?|communities|community pages?|forums?|topics?)\b/i],
    detail: "Users create or join groups, post within them, and see a feed limited to their groups.",
    need: "Share with a smaller interest group",
  },
  {
    id: "privacy-controls",
    name: "Privacy controls",
    patterns: [/\b(private (?:accounts?|profiles?)|visibility|who can see|block(?:ing)? (?:users?|accounts?)|data (?:download|delete))\b/i],
    detail: "Users choose who can see each post, hide their profile from search, and download or delete their data.",
    need: "Control who sees what they share",
  },
];

export const socialDomain: DomainDefinition = {
  id: "social",
  label: "Social networking",
  summary: "Platforms where users build profiles, share posts, follow others, and message each other.",
  signals: [
    { pattern: /\b(social (?:network(?:ing)?|media|platform|app)|community platform|social app)\b/i, weight: 9, label: "social network" },
    { pattern: /\b(follow(?:ers?|ing)?|friends?|feed|timeline|posts?|status updates?)\b/i, weight: 3.5, label: "posts and followers" },
    { pattern: /\b(profiles?|direct messages?|dms?|comments?|likes?|groups?|communities)\b/i, weight: 2, label: "social features" },
  ],
  features,
  nfrs: [
    {
      id: "feed-performance",
      title: "Fast feed loading",
      detail: "The feed renders its first screen in under a second on a mid-range phone, with pagination instead of loading everything.",
    },
    {
      id: "abuse-protection",
      title: "Protection from abuse and spam",
      detail:
        "Rate limits apply to posting, commenting, and messaging, reported content is queued for review, and blocked users cannot message or follow.",
    },
    {
      id: "privacy-defaults",
      title: "Private-by-default settings",
      detail:
        "New accounts start with the safest visibility setting, every visibility check is enforced on the server, and users can download or delete their data.",
    },
    {
      id: "media-safety",
      title: "Safe media uploads",
      detail: "Uploads are limited by type and size, stripped of location metadata, and served through an image CDN.",
    },
  ],
  metrics: [
    { id: "daily-active", metric: "Daily active users", detail: "Number of users who open the app and interact on a given day." },
    { id: "engagement", metric: "Engagement rate", detail: "Share of feed views that result in a like, comment, or share." },
    { id: "retention", metric: "30-day retention", detail: "Share of new users who return within 30 days of signing up." },
    { id: "report-response", metric: "Time to review a report", detail: "Average time between an abuse report and a moderator decision." },
  ],
  constraints: [
    {
      label: "Safety & moderation policy",
      kind: "compliance",
      missing: "Not specified — confirm community guidelines, age limits, and how reports will be reviewed.",
    },
    {
      label: "Data protection",
      kind: "compliance",
      missing: "Not specified — confirm privacy obligations, data retention, and deletion expectations.",
    },
    {
      label: "Budget",
      kind: "budget",
      missing: "Not specified — confirm the budget for hosting, media storage, and moderation.",
    },
    {
      label: "Timeline",
      kind: "timeline",
      missing: "Not specified — confirm the launch date and expected first audience.",
    },
  ],
  defaultAudience: {
    name: "Members of the community",
    description: "People who create profiles, share posts, and follow each other.",
    needs: ["Share updates with people who care", "See what their connections posted", "Message and respond safely"],
  },
  audienceOptions: [
    { value: "individuals", label: "Individual users", hint: "Share posts and follow others" },
    { value: "creators", label: "Creators and public figures", hint: "Build an audience" },
    { value: "groups", label: "Communities and groups", hint: "Post within a shared interest group" },
    { value: "moderators", label: "Moderators and admins", hint: "Review reports and keep the community safe" },
  ],
  audienceProfiles: {
    individuals: {
      name: "Individual users",
      description: "People who post updates and follow friends or interests.",
      needs: ["Share updates easily", "See posts from people they follow"],
    },
    creators: {
      name: "Creators and public figures",
      description: "People sharing regularly with a wider audience.",
      needs: ["Reach followers consistently", "See how posts perform"],
    },
    groups: {
      name: "Communities and groups",
      description: "People with a shared interest who post inside a group.",
      needs: ["Keep discussion in one place", "Find people with the same interest"],
    },
    moderators: {
      name: "Moderators and admins",
      description: "People reviewing reports and enforcing community guidelines.",
      needs: ["Review reports quickly", "Remove content and act on accounts"],
    },
  },
  answers: {
    features: {
      features: {
        profiles: {
          title: "User profiles",
          detail: "Each user has a profile with a display name, photo, short bio, and their posts.",
          need: "Present themselves and see who they are talking to",
        },
        "posts-feed": {
          title: "Posts & feed",
          detail: "Users publish text and media posts, and see a feed of posts from the people they follow.",
          need: "Share updates and see what others posted",
          metric: { metric: "Posts created per week", detail: "Number of posts published by active users each week." },
        },
        "follow-graph": {
          title: "Follow or friend connections",
          detail: "Users follow or connect with others, see counts, and can remove a connection at any time.",
          need: "Choose whose updates appear in their feed",
        },
        messaging: {
          title: "Direct messaging",
          detail: "Users send one-to-one messages with delivery status and the option to block a sender.",
          need: "Talk privately inside the app",
        },
        reactions: {
          title: "Likes & comments",
          detail: "Users react to posts and leave threaded comments, with counts shown on each post.",
          need: "Respond to what others shared",
        },
        media: {
          title: "Photo & media sharing",
          detail: "Users attach photos or short videos to posts, compressed and size-limited before upload.",
          need: "Share more than text",
        },
        groups: {
          title: "Groups & communities",
          detail: "Users create or join groups, post within them, and see a group-only feed.",
          need: "Share with a smaller interest group",
        },
      },
      "messaging-followup": {
        "read-receipts": {
          title: "Message read receipts",
          detail: "Senders see when a message was delivered and read.",
          need: "Know whether a message was seen",
        },
        attachments: {
          title: "Photo attachments in messages",
          detail: "Users attach photos to a direct message, with the same size and type checks as posts.",
          need: "Send a photo privately",
        },
        "group-chat": {
          title: "Group conversations",
          detail: "Users create a conversation with several people and see who is in it.",
          need: "Talk with a small group privately",
        },
        "mute-block": {
          title: "Mute and block conversations",
          detail: "Users mute a conversation or block an account so it can no longer send messages.",
          need: "Stop unwanted messages",
        },
        "search-history": {
          title: "Message history search",
          detail: "Users search their own conversations by keyword, limited to messages they took part in.",
          need: "Find an earlier conversation",
        },
      },
      safety: {
        "private-profiles": {
          title: "Private profiles",
          detail: "Users approve who can follow them, and posts are visible only to approved followers.",
        },
        "block-report": {
          title: "Blocking and reporting",
          detail: "Users block accounts and report posts or messages, and blocked users cannot follow or message them.",
        },
        "content-moderation": {
          title: "Moderation queue",
          detail: "Reported content is queued for review, and moderators remove posts and act on accounts with an audit trail.",
        },
        "data-controls": {
          title: "Download and delete data",
          detail: "Users can download their posts and messages and delete their account with its content.",
        },
        "age-gate": {
          title: "Age minimum",
          detail: "Accounts below the minimum age are not created, and the rule is enforced on the server during sign-up.",
        },
      },
      updates: {
        realtime: {
          title: "Real-time feed and message updates",
          detail: "New posts, comments, and messages appear without a manual refresh.",
        },
        "pull-refresh": {
          title: "Refresh on pull",
          detail: "The feed loads newer posts when the user pulls to refresh or reloads the page.",
        },
        periodic: {
          title: "Background refresh",
          detail: "The feed refreshes on a short interval while the app is open.",
        },
      },
    },
    users: {
      users: {
        individuals: {
          name: "Individual users",
          description: "People who post updates and follow friends or interests.",
          needs: ["Share updates easily", "See posts from people they follow"],
        },
        creators: {
          name: "Creators and public figures",
          description: "People sharing regularly with a wider audience.",
          needs: ["Reach followers consistently", "See how posts perform"],
        },
        groups: {
          name: "Communities and groups",
          description: "People with a shared interest who post inside a group.",
          needs: ["Keep discussion in one place", "Find people with the same interest"],
        },
        moderators: {
          name: "Moderators and admins",
          description: "People reviewing reports and enforcing community guidelines.",
          needs: ["Review reports quickly", "Remove content and act on accounts"],
        },
      },
    },
    integrations: {
      integrations: {
        "push-notifications": {
          name: "Push notification service",
          detail: "Push notifications for follows, likes, comments, and messages, with per-user preferences.",
        },
        "media-storage": {
          name: "Cloud media storage",
          detail: "Object storage and an image CDN for photos and video thumbnails.",
        },
        "email-sms": {
          name: "Email and SMS delivery",
          detail: "Account verification and security emails, with SMS where needed.",
        },
        analytics: {
          name: "Product analytics",
          detail: "Event tracking for sign-up, feed views, and engagement so the team can measure retention.",
        },
      },
    },
    ignored: {
      integrations: ["none"],
    },
  },
  problem: (ctx) =>
    `People want to share updates and follow each other in one place, but conversations are scattered across chat groups and feeds are hard to control${
      ctx.featureNames.length > 0 ? ` — the request asks for ${ctx.featureNames.slice(0, 3).map((name) => name.toLowerCase()).join(", ")}` : ""
    }.`,
  outcome: () =>
    "Users create a profile, share posts, follow people they care about, and message them safely inside one platform.",
  title: ({ input }) => {
    if (/\b(forum|discussion|community platform)\b/i.test(input)) return "Community Discussion Platform";
    if (/\b(messaging|chat app)\b/i.test(input)) return "Social Messaging App";
    return "Social Networking Platform";
  },
  technology: (ctx) => [
    {
      label: "Platform",
      value:
        ctx.platform.id !== "unknown"
          ? `${ctx.platform.label} for members, with a moderation view for staff.`
          : "A mobile-first web application with a moderation dashboard for staff.",
      source: ctx.platform.id !== "unknown" ? "input" : "assumed",
    },
    {
      label: "Application stack",
      value: "A Next.js application with a relational database storing users, follows, posts, comments, and messages.",
      source: "assumed",
    },
    {
      label: "Media handling",
      value: "Images uploaded to private object storage, resized by an image CDN, and metadata stripped on upload.",
      source: "assumed",
    },
    {
      label: "Feed delivery",
      value: "Server-side paginated feed queries with short-lived caching, and like and comment counts updated atomically.",
      source: "assumed",
    },
    {
      label: "Moderation",
      value: "Rate limits on posting and messaging plus a report queue reviewed by moderators with an audit log.",
      source: "assumed",
    },
  ],
  openQuestions: {
    constraints: ["What community guidelines, age limits, and moderation capacity apply to the first release?"],
    platform: ["Should members use a mobile app or a web app, and what do moderators use?"],
    integrations: ["Which push notification, media storage, or analytics services must the first release connect to?"],
    metrics: ["Which measures matter most — daily active users, engagement, or 30-day retention?"],
    nonFunctional: ["How large is the expected audience, and how fast must the feed and messages update?"],
    problem: ["What is missing today — a place to share updates, a way to find people, or safer messaging?"],
    users: ["Who is the community for — individuals, creators, groups, or moderators?"],
  },
  questions: [
    {
      id: "q-sn-users",
      field: "users",
      dimension: "users",
      order: 20,
      priority: 96,
      kind: "multi",
      prompt: "Who will use the social platform?",
      help: "Select every group that needs access. Each group gets a different view and permissions.",
      options: [
        { value: "individuals", label: "Individual users", hint: "Share posts and follow others" },
        { value: "creators", label: "Creators and public figures", hint: "Build an audience" },
        { value: "groups", label: "Communities and groups", hint: "Post within a shared interest group" },
        { value: "moderators", label: "Moderators and admins", hint: "Review reports and keep the community safe" },
      ],
      allowOther: true,
      otherLabel: "Another group",
    },
    {
      id: "q-sn-features",
      field: "features",
      dimension: "functional",
      order: 30,
      priority: 95,
      kind: "multi",
      prompt: "Which social features belong in the first release?",
      help: "Select every capability the first release needs. Only selected items become requirements.",
      options: [
        { value: "profiles", label: "User profiles", hint: "Name, photo, bio, and their posts" },
        { value: "posts-feed", label: "Posts and feed", hint: "Share updates and see others'" },
        { value: "follow-graph", label: "Follow or friend connections", hint: "Choose whose posts appear" },
        { value: "messaging", label: "Direct messaging", hint: "Private one-to-one messages" },
        { value: "reactions", label: "Likes and comments", hint: "React and reply to posts" },
        { value: "media", label: "Photo and video sharing", hint: "Attach media to posts" },
        { value: "groups", label: "Groups and communities", hint: "Interest-based feeds" },
      ],
      allowOther: true,
      otherLabel: "Another feature",
    },
    {
      id: "q-sn-safety",
      field: "safety",
      dimension: "nonFunctional",
      order: 50,
      priority: 90,
      kind: "multi",
      prompt: "What privacy and safety controls are needed?",
      help: "These become non-functional requirements and constraints.",
      options: [
        { value: "private-profiles", label: "Private profiles", hint: "Approve who can follow you" },
        { value: "block-report", label: "Blocking and reporting", hint: "Report posts and block accounts" },
        { value: "content-moderation", label: "Moderation queue", hint: "Moderators review reported content" },
        { value: "data-controls", label: "Download and delete data", hint: "Users own their content" },
        { value: "age-gate", label: "Age minimum", hint: "Enforce a minimum sign-up age" },
      ],
      allowOther: true,
      otherLabel: "Another control",
    },
    {
      id: "q-sn-updates",
      field: "updates",
      dimension: "functional",
      order: 45,
      priority: 86,
      kind: "single",
      prompt: "How should the feed and messages update?",
      help: "Pick the closest option. This shapes the real-time architecture.",
      options: [
        { value: "realtime", label: "Real-time updates", hint: "New posts and messages appear instantly" },
        { value: "pull-refresh", label: "Refresh on pull", hint: "Users refresh the feed themselves" },
        { value: "periodic", label: "Background refresh", hint: "The feed updates on a short interval" },
      ],
      allowOther: true,
      otherLabel: "Something else",
    },
    {
      id: "q-sn-messaging-followup",
      field: "messaging-followup",
      dimension: "functional",
      order: 76,
      priority: 99,
      kind: "multi",
      prompt: "What should direct messaging include?",
      help: "This follow-up appears because messaging was selected.",
      options: [
        { value: "read-receipts", label: "Read receipts", hint: "Show when a message was read" },
        { value: "attachments", label: "Photo attachments", hint: "Send images in a conversation" },
        { value: "group-chat", label: "Group conversations", hint: "Chat with several people at once" },
        { value: "mute-block", label: "Mute and block", hint: "Stop messages from an account" },
        { value: "search-history", label: "Search message history", hint: "Find an earlier conversation" },
      ],
      allowOther: true,
      otherLabel: "Something else",
      followUp: true,
      when: (ctx) => ctx.picked("features", "messaging"),
    },
    {
      id: "q-sn-integrations",
      field: "integrations",
      dimension: "integrations",
      order: 60,
      priority: 84,
      kind: "multi",
      prompt: "Does the platform need to connect to other services?",
      help: "Select all that apply, or choose 'None — standalone'.",
      options: [
        { value: "push-notifications", label: "Push notifications", hint: "Follows, likes, comments, messages" },
        { value: "media-storage", label: "Cloud media storage and CDN", hint: "Photos and video thumbnails" },
        { value: "email-sms", label: "Email and SMS delivery", hint: "Verification and security notices" },
        { value: "analytics", label: "Product analytics", hint: "Measure sign-up and engagement" },
        { value: "none", label: "None — standalone", hint: "No external connections in the first release" },
      ],
      allowOther: true,
      otherLabel: "Another service",
    },
    {
      id: "q-sn-constraints",
      field: "constraints",
      dimension: "constraints",
      order: 80,
      priority: 74,
      kind: "text",
      prompt: "What constraints should the brief respect?",
      help: "Community guidelines, age limits, launch date, budget, or expected audience size. One line is enough.",
      placeholder: "e.g. 5,000 users at launch, moderation by one person, launch in 3 months, budget around $20k",
      maxLength: 600,
    },
    {
      id: "q-sn-problem",
      field: "problem",
      dimension: "problem",
      order: 10,
      priority: 68,
      kind: "text",
      prompt: "What problem should the social platform solve?",
      help: "One or two sentences about how people share and communicate today and where it breaks down.",
      placeholder: "e.g. Updates are lost in group chats, people cannot find others with the same interest, and there is no way to report abuse.",
      maxLength: 600,
      when: (ctx) => ctx.finding("problem").status !== "found",
    },
  ],
};
