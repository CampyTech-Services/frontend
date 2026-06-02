export const utilityLinks = [
  { label: "About Us", to: "/about" },
  { label: "Contact", to: "/contact" },
  { label: "Advertise", to: "/advertise" },
];

export const primaryNavigationItems = [
  { label: "Home", to: "/" },
  { label: "News", href: "/#latest-stories" },
  {
    label: "Opportunities",
    href: "/#student-platform",
    featureFlag: "studentPlatform",
  },
  {
    label: "Student Portal",
    to: "/student-portal",
    featureFlag: "studentPlatform",
  },
  {
    label: "Marketplace",
    href: "/student-portal#marketplace",
    featureFlag: "studentPlatform",
  },
  { label: "Scholarships", href: "/#browse-categories" },
  { label: "Services", to: "/services" },
];

export const footerColumns = [
  {
    title: "Quick Links",
    links: [
      { label: "Home", to: "/" },
      { label: "Latest News", to: "/#latest-stories" },
      { label: "Admission Guide", to: "/#browse-categories" },
      { label: "Services", to: "/services" },
      { label: "Saved Stories", to: "/saved" },
      { label: "Tech Courses", to: "/services#tech-courses" },
    ],
  },
  {
    title: "Categories",
    links: [
      { label: "Universities", to: "/#browse-categories" },
      { label: "Polytechnics", to: "/#browse-categories" },
      { label: "JAMB Updates", to: "/#browse-categories" },
      { label: "WAEC News", to: "/#browse-categories" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "About Us", to: "/about" },
      { label: "Contact Us", to: "/contact" },
      { label: "Privacy Policy", to: "/privacy" },
      { label: "Terms of Service", to: "/terms" },
    ],
  },
];
