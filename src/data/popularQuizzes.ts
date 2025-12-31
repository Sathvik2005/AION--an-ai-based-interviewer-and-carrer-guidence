export const popularQuizzes = {
  "Frontend Developer": [
    {
      question: "Explain the concept of Virtual DOM in React and how it improves performance.",
      answer: "The Virtual DOM is a lightweight copy of the actual DOM. React uses it to identify changes (diffing) and only updates the necessary parts of the real DOM (reconciliation), minimizing expensive DOM operations."
    },
    {
      question: "What is the difference between 'var', 'let', and 'const' in JavaScript?",
      answer: "'var' is function-scoped and hoisted. 'let' and 'const' are block-scoped. 'const' cannot be reassigned, while 'let' can. 'let' and 'const' are not initialized until their definition is evaluated (temporal dead zone)."
    },
    {
      question: "Describe the CSS Box Model.",
      answer: "The CSS Box Model consists of margins, borders, padding, and the actual content. It determines how elements are displayed and interact with each other in terms of layout and spacing."
    },
    {
      question: "What are React Hooks? Name two common hooks and their purpose.",
      answer: "Hooks allow function components to use state and lifecycle features. useState manages local state, and useEffect handles side effects like data fetching or subscriptions."
    },
    {
      question: "How do you optimize a React application for performance?",
      answer: "Techniques include using React.memo for component memoization, useMemo and useCallback to prevent unnecessary calculations/re-renders, code splitting with React.lazy, and optimizing images/assets."
    }
  ],
  "Product Manager": [
    {
      question: "How do you prioritize features for a new product launch?",
      answer: "I use frameworks like RICE (Reach, Impact, Confidence, Effort) or MoSCoW (Must have, Should have, Could have, Won't have). I also align priorities with business goals and user needs."
    },
    {
      question: "Describe a time you had to say 'no' to a stakeholder. How did you handle it?",
      answer: "Focus on the 'why'. I explained the trade-offs, showed data supporting the current roadmap, and offered alternative solutions or a later timeline for their request."
    },
    {
      question: "How do you measure the success of a product?",
      answer: "I define KPIs (Key Performance Indicators) such as User Acquisition Cost (CAC), Lifetime Value (LTV), Churn Rate, Daily Active Users (DAU), and Net Promoter Score (NPS)."
    },
    {
      question: "What is your process for conducting user research?",
      answer: "I start with a hypothesis, choose the right method (surveys, interviews, usability testing), recruit participants, conduct the research, analyze the data for patterns, and synthesize insights."
    },
    {
      question: "Explain the difference between Agile and Waterfall methodologies.",
      answer: "Waterfall is linear and sequential; requirements are defined upfront. Agile is iterative and flexible, allowing for changes and continuous feedback throughout the development cycle."
    }
  ],
  "Data Scientist": [
    {
      question: "What is the difference between supervised and unsupervised learning?",
      answer: "Supervised learning uses labeled data to train models (e.g., classification, regression). Unsupervised learning finds patterns in unlabeled data (e.g., clustering, dimensionality reduction)."
    },
    {
      question: "Explain the bias-variance tradeoff.",
      answer: "Bias is the error from erroneous assumptions (underfitting). Variance is the error from sensitivity to small fluctuations in the training set (overfitting). The goal is to minimize both for a robust model."
    },
    {
      question: "What is overfitting and how can you prevent it?",
      answer: "Overfitting happens when a model learns noise instead of the signal. Prevention methods include cross-validation, regularization (L1/L2), pruning (trees), and using more training data."
    },
    {
      question: "Explain the concept of p-value.",
      answer: "The p-value measures the probability of observing results at least as extreme as the ones observed, assuming the null hypothesis is true. A low p-value (< 0.05) suggests rejecting the null hypothesis."
    },
    {
      question: "What is a confusion matrix?",
      answer: "A table used to evaluate the performance of a classification model. It shows True Positives, True Negatives, False Positives, and False Negatives."
    }
  ],
  "UX Designer": [
    {
      question: "Walk me through your design process.",
      answer: "I typically follow the Double Diamond process: Discover (research), Define (problem statement), Develop (ideation/prototyping), and Deliver (testing/refining)."
    },
    {
      question: "How do you handle feedback from developers that a design is too difficult to implement?",
      answer: "I collaborate with them to understand the technical constraints. We then brainstorm compromises that maintain the user experience while being feasible to build."
    },
    {
      question: "What is the difference between UI and UX?",
      answer: "UX (User Experience) focuses on the overall feel and journey of the user. UI (User Interface) focuses on the visual elements—colors, typography, and layout—that the user interacts with."
    },
    {
      question: "Why is accessibility important in design?",
      answer: "Accessibility ensures that products are usable by people with disabilities. It expands the user base, improves usability for everyone, and is often a legal requirement."
    },
    {
      question: "What tools do you use for prototyping?",
      answer: "I primarily use Figma for high-fidelity prototypes. I also use tools like Adobe XD, Sketch, or even paper and pencil for low-fidelity wireframing."
    }
  ]
};
