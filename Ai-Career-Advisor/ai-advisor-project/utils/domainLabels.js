/**
 * Centralized domain label mappings for user-friendly display
 * Maps database values to display labels
 */
export const domainLabels = {
  tech: "Technology",
  business: "Business", 
  cyber: "Cybersecurity",
  general: "General",
  "web-development": "Web Development",
  "data-science": "Data Science",
  "mobile-development": "Mobile Development",
  "ai-ml": "AI & Machine Learning",
  "cloud-computing": "Cloud Computing",
  "devops": "DevOps",
  "blockchain": "Blockchain",
  "game-development": "Game Development",
  "ui-ux": "UI/UX Design",
  "digital-marketing": "Digital Marketing",
  "finance": "Finance",
  "healthcare": "Healthcare",
  "education": "Education",
  "ecommerce": "E-commerce",
  "consulting": "Consulting"
};

/**
 * Get display label for domain
 * @param {string} domain - Database domain value
 * @returns {string} User-friendly domain label
 */
export const getDomainLabel = (domain) => {
  return domainLabels[domain] || domain;
};

/**
 * Get all available domain options for forms
 * @returns {Array} Array of {value, label} objects
 */
export const getDomainOptions = () => {
  return Object.entries(domainLabels).map(([value, label]) => ({
    value,
    label
  }));
};
