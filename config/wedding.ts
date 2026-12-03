/**
 * Demo wedding content. Replace values here when the couple confirms details.
 * Dates use ISO 8601; displayed copy belongs in locale message catalogs.
 */
export const weddingContent = {
  couple: {
    brideName: "Himbarsha Das",
    groomName: "Abhilekh Dowerah",
    brideShortName: "Pilpili",
    groomShortName: "Abhilekh"
  },
  wedding: {
    date: "2027-04-18T10:30:00+05:30", dateLabel: "18 April 2027", time: "10:30 AM",
    venue: "The Garden Pavilion", address: "Beltola, Guwahati, Assam 781028, India",
    mapQuery: "The Garden Pavilion, Beltola, Guwahati, Assam"
  },
  events: [
    { id: "engagement", date: "2027-04-16", time: "5:00 PM", venue: "The Garden Pavilion", descriptionKey: "engagementDescription" },
    { id: "haldi", date: "2027-04-17", time: "9:00 AM", venue: "Deka Residence, Guwahati", descriptionKey: "haldiDescription" },
    { id: "mehendi", date: "2027-04-17", time: "3:30 PM", venue: "Deka Residence, Guwahati", descriptionKey: "mehendiDescription" },
    { id: "wedding", date: "2027-04-18", time: "10:30 AM", venue: "The Garden Pavilion", descriptionKey: "weddingDescription" },
    { id: "reception", date: "2027-04-18", time: "7:00 PM", venue: "The Garden Pavilion", descriptionKey: "receptionDescription" }
  ],
  story: [
    { id: "meeting", date: "A spring afternoon", image: "/images/dummy/story-meeting.svg" },
    { id: "conversation", date: "A little later", image: "/images/dummy/story-conversation.svg" },
    { id: "first-date", date: "A day to remember", image: "/images/dummy/story-first-date.svg" },
    { id: "memories", date: "Countless little moments", image: "/images/dummy/story-memories.svg" },
    { id: "engagement", date: "A promise made", image: "/images/dummy/story-engagement.svg" },
    { id: "announcement", date: "The next chapter", image: "/images/dummy/story-announcement.svg" }
  ],
  families: {
    bride: [
      { id: "bride-parent-1", name: "Mrs. & Mr. Deka", relation: "Parents", bioKey: "familyBioOne", image: "/images/dummy/family-bride-1.svg" },
      { id: "bride-parent-2", name: "Family & loved ones", relation: "Loved ones", bioKey: "familyBioTwo", image: "/images/dummy/family-bride-2.svg" }
    ],
    groom: [
      { id: "groom-parent-1", name: "Mrs. & Mr. Dowerah", relation: "Parents", bioKey: "familyBioOne", image: "/images/dummy/family-groom-1.svg" },
      { id: "groom-parent-2", name: "Family & loved ones", relation: "Loved ones", bioKey: "familyBioTwo", image: "/images/dummy/family-groom-2.svg" }
    ]
  },
  gallery: [
    { id: "memory-1", image: "/images/couple/1.jpeg", captionKey: "galleryCaptionOne", shape: "tall" },
    { id: "memory-2", image: "/images/couple/2.jpeg", captionKey: "galleryCaptionTwo", shape: "tall" },
    { id: "memory-3", image: "/images/couple/3.jpeg", captionKey: "galleryCaptionThree", shape: "wide" },
    { id: "memory-4", image: "/images/couple/4.jpeg", captionKey: "galleryCaptionFour", shape: "tall" },
    { id: "memory-5", image: "/images/couple/5.jpeg", captionKey: "galleryCaptionFive", shape: "tall" },
    { id: "memory-6", image: "/images/couple/6.jpeg", captionKey: "galleryCaptionSix", shape: "tall" },
    { id: "memory-7", image: "/images/couple/7.jpeg", captionKey: "galleryCaptionOne", shape: "tall" },
    { id: "memory-8", image: "/images/couple/8.jpeg", captionKey: "galleryCaptionTwo", shape: "tall" },
    { id: "memory-9", image: "/images/couple/9.jpeg", captionKey: "galleryCaptionThree", shape: "tall" },
    { id: "memory-10", image: "/images/couple/10.jpeg", captionKey: "galleryCaptionFour", shape: "tall" },
    { id: "memory-11", image: "/images/couple/11.jpeg", captionKey: "galleryCaptionFive", shape: "tall" },
    { id: "memory-12", image: "/images/couple/12.jpeg", captionKey: "galleryCaptionSix", shape: "tall" },
    { id: "memory-13", image: "/images/couple/13.jpeg", captionKey: "galleryCaptionOne", shape: "tall" },
    { id: "memory-14", image: "/images/couple/14.jpeg", captionKey: "galleryCaptionTwo", shape: "tall" },
    { id: "memory-15", image: "/images/couple/15.jpeg", captionKey: "galleryCaptionThree", shape: "tall" }
  ],
  familiesContact: { email: "hello@example.com", phone: "+91 90000 00000" },
  rsvp: { deadline: "2027-03-31", maxAttendees: 6 }
} as const;
