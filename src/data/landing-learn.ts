import { LearnSectionProps } from "@/components/organisms/LearnSection";

export const learningData = {
    title: "Learn from Industry Experts",
    subtitle: "Leading JavaScript professionals shared their insights in carefully curated sessions. Explore what they covered.",
    items: [
        {
            title: "Learn from industry experts",
            description: "Brought to you by experts in frameworks like React, Vue, and Angular, as well as developer tooling, testing, and much, much more. The latest insights and best practices from those shaping the future of web development.",
            cta: {
                label: "Discover the talks",
                href: "/talks"
            }
        },
        {
            title: "Get hands-on with workshops",
            description: "Enough talk, let’s build! For those specific use-cases that require a deeper dive than possible on stage. Small groups, experts in the room, and time for questions.",
            cta: {
                label: "See the workshops",
                href: "/workshops"
            }
        },
        {
            title: "Connect with your community",
            description: "The amazing ZurichJS community came together to make friends, network, and create long-lasting connections across borders.",
            cta: {
                label: "See full schedule",
                href: "/schedule"
            }
        },
        {
            title: "... at an affordable price",
            description: "In Switzerland! What? That’s right. Community pricing, up to 50% lower than other European conferences in the web dev space.",
            cta: {
                label: "Read about us",
                href: "/about"
            }
        }
    ]
} satisfies LearnSectionProps
