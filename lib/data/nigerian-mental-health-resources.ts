export interface MentalHealthResource {
  name: string
  phone: string[]
  description: string
  availability: string
  type: "crisis" | "counseling" | "emergency" | "substance"
  sourceUrl: string
}

// Published contacts checked against provider, government, or MANI directory pages.
// Phone lines have not been test-called. For immediate danger use emergency services.
export const nigerianMentalHealthResources: MentalHealthResource[] = [
  {
    name: "Mentally Aware Nigeria Initiative (MANI)",
    phone: ["0809 111 6264", "0811 1680 686"],
    description: "Mental health counselling and support in Nigeria",
    availability: "Check current hours",
    type: "crisis",
    sourceUrl: "https://mentallyaware.org/resource-centre/",
  },
  {
    name: "Lagos Lifeline",
    phone: ["0700 000 6463", "090 9000 6463"],
    description: "Mental health support through the Lagos State Ministry of Health",
    availability: "Check current hours",
    type: "counseling",
    sourceUrl: "https://www.lagosstate.gov.ng/news/Health%20Services/view/6722bfa71415802f26321399",
  },
  {
    name: "Federal Neuro-Psychiatric Hospital, Yaba",
    phone: [],
    description: "Mental health assessment and treatment. Visit the hospital's website for contact and appointment information.",
    availability: "Check clinic hours",
    type: "counseling",
    sourceUrl: "https://fnphyaba.gov.ng/health-information/",
  },
  {
    name: "Suicide Research and Prevention Initiative (SURPIN)",
    phone: ["09080217555", "09034400009", "08111909909", "07013811143"],
    description: "Suicide prevention and counselling contacts listed by MANI",
    availability: "Check current hours",
    type: "crisis",
    sourceUrl: "https://mentallyaware.org/resource-centre/",
  },
  {
    name: "Lagos Suicide Hotlines",
    phone: ["08058820777", "09030000741"],
    description: "Lagos counselling contacts listed by MANI",
    availability: "Check current hours",
    type: "crisis",
    sourceUrl: "https://mentallyaware.org/resource-centre/",
  },
  {
    name: "National Emergency Hotline",
    phone: ["112"],
    description: "Nigeria's designated national emergency number",
    availability: "24/7",
    type: "emergency",
    sourceUrl: "https://www.ncc.gov.ng/about/servicom-charter/departmental-charters/special-duties-department-service-charter?page=3",
  },
  {
    name: "Lagos Emergency Hotline",
    phone: ["767"],
    description: "Emergency assistance in Lagos State",
    availability: "24/7",
    type: "emergency",
    sourceUrl: "https://lagosstate.gov.ng/connect",
  },
  {
    name: "NDLEA Substance Abuse Helpline",
    phone: ["0800 1020 3040"],
    description: "NDLEA's toll-free substance dependence helpline",
    availability: "24/7 (as published by NDLEA)",
    type: "substance",
    sourceUrl: "https://www.ndlea.gov.ng/blog/sustainable-national-prosperity-must-be-built-on-productive-enterprise-capacity-of-nigerians-to-create-value-says-vp-shettima",
  },
]

export function getResourcesByType(type?: MentalHealthResource["type"]) {
  if (!type) return nigerianMentalHealthResources
  return nigerianMentalHealthResources.filter((resource) => resource.type === type)
}
