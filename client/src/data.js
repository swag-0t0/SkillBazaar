export const footerConfig = {
  heading: "The #1 Marketplace for Professional Services",
  companyName: "SkillBazaar",
  slogan: "Top-rated Talent, Trusted by Companies Worldwide",
  footerCategories: [
    {
      title: "Categories",
      links: [
        { name: "Graphics & Design", url: "/category/graphics-design" },
        { name: "Digital Marketing", url: "/category/digital-marketing" },
        { name: "Writing & Translation", url: "/category/writing-translation" },
        { name: "Video & Animation", url: "/category/video-animation" },
        { name: "Music & Audio", url: "/category/music-audio" },
        { name: "Programming & Tech", url: "/category/programming-tech" }
      ]
    },
    {
      title: "About",
      links: [
        { name: "About Us", url: "/about" },
        { name: "Careers", url: "/careers" },
        { name: "Press & News", url: "/press" },
        { name: "Partnerships", url: "/partnerships" },
        { name: "Privacy Policy", url: "/privacy" },
        { name: "Terms of Service", url: "/terms" }
      ]
    },
    {
      title: "Support",
      links: [
        { name: "Help & Support", url: "/help" },
        { name: "Trust & Safety", url: "/trust-safety" },
        { name: "Selling on SkillBazaar", url: "/seller-guide" },
        { name: "Buying on SkillBazaar", url: "/buyer-guide" }
      ]
    },
    {
      title: "Community",
      links: [
        { name: "Customer Success Stories", url: "/success-stories" },
        { name: "Community hub", url: "/community" },
        { name: "Forum", url: "/forum" },
        { name: "Events", url: "/events" },
        { name: "Blog", url: "/blog" }
      ]
    }
  ],

  socialLinks: [
    {
      name: "Facebook",
      icon: "/img/facebook.png",
      url: "https://facebook.com/skillbazaar",
      ariaLabel: "Follow us on Facebook"
    },
    {
      name: "Instagram",
      icon: "/img/instagram.png",
      url: "https://instagram.com/skillbazaar",
      ariaLabel: "Follow us on Instagram"
    },
    {
      name: "Twitter",
      icon: "/img/twitter.png",
      url: "https://twitter.com"
    },
    {
      name: "LinkedIn",
      icon: "/img/linkedin.png",
      url: "https://linkedin.com"
    },
    {
      name: "Pinterest",
      icon: "/img/pinterest.png",
      url: "https://pinterest.com"
    }
  ],

  legalLinks: [
    { name: "Privacy Policy", url: "/privacy" },
    { name: "Terms of Service", url: "/terms" },
    { name: "Cookie Policy", url: "/cookies" }
  ]
};

// Add utility functions for footer
export const getFooterYear = () => new Date().getFullYear();

export const getCopyrightText = () => 
  `© ${getFooterYear()} ${footerConfig.companyName}®`;
