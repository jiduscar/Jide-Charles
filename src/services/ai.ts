export const generateContent = async (type: string, prompt: any) => {
  // Mocking AI response based on type
  await new Promise(resolve => setTimeout(resolve, 1500));

  switch (type) {
    case 'proposal':
      return {
        title: `Proposal for ${prompt.clientName}`,
        summary: "This is a professionally crafted proposal based on your requirements...",
        scope: ["Design", "Development", "Deployment"],
        estimatedTimeline: "4 weeks",
        price: "$5,000"
      };
    case 'invoice':
      return {
        invoiceNumber: "INV-" + Math.floor(Math.random() * 10000),
        items: [
          { description: prompt.serviceName || "Service Fee", amount: prompt.amount || 1000 }
        ],
        total: prompt.amount || 1000
      };
    case 'website_content':
      return {
        headline: "Revolutionize Your Business with Our AI Solutions",
        subheadline: "Tailored strategies for modern SMEs.",
        features: ["Efficiency", "Automation", "Growth"]
      };
    case 'email':
      return {
        subject: "Quick update regarding our project",
        body: "Hi there,\n\nI hope you're having a great week. I wanted to follow up on..."
      };
    case 'social_media':
      return {
        caption: "Excited to share our latest project! 🚀 #innovation #business #growth",
        hashtags: ["#tech", "#SME", "#AI"]
      };
    default:
      return { content: "Generated content goes here..." };
  }
};
