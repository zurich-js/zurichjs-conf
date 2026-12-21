import React, { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Clock, ExternalLink, MapPin, TrainFront } from "lucide-react";
import { SEO, organizationSchema, generateBreadcrumbSchema } from "@/components/SEO";
import { aboutPageData } from "@/data/about-us";
import { SiteFooter, ShapedSection, AboutCTASection} from "@/components/organisms";
import {Button, Heading, Kicker} from "@/components/atoms";
import {AnchorHeading, Infotip, StickyTicketCta} from "@/components/molecules";
import {TeamMemberCard} from "@/components/molecules/TeamMemberCard";
import {ValueCard} from "@/components/molecules/ValueCard";
import { useCart } from "@/contexts/CartContext";
import { useTicketPricing } from "@/hooks/useTicketPricing";
import { edition } from '@/config/edition';

function AfterPartyCarousel() {
  const images = aboutPageData.afterParty.images;
  const [current, setCurrent] = useState(0);

  const prev = () => setCurrent((c) => (c === 0 ? images.length - 1 : c - 1));
  const next = () => setCurrent((c) => (c === images.length - 1 ? 0 : c + 1));

  return (
    <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-brand-gray-darkest group">
      {images.map((img, i) => (
        <Image
          key={img.src}
          src={img.src}
          alt={img.alt}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className={`object-cover transition-opacity duration-500 ${i === current ? "opacity-100" : "opacity-0"}`}
          priority={i === 0}
        />
      ))}
      {images.length > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Previous image"
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={next}
            aria-label="Next image"
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ChevronRight size={20} />
          </button>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                aria-label={`Go to image ${i + 1}`}
                className={`w-2 h-2 rounded-full transition-colors ${i === current ? "bg-white" : "bg-white/50"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function AboutUs() {
  // Breadcrumb schema for about page
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'About', url: '/about' },
  ]);

  const { addToCart, navigateToCart } = useCart();
  const { plans: ticketPlans, currentStage } = useTicketPricing();
  const vipPlan = ticketPlans.find((plan) => plan.id === 'vip');

  const handleBookVip = () => {
    if (!vipPlan) {
      // Fallback: navigate to tickets section if VIP pricing isn't loaded
      window.location.href = aboutPageData.afterParty.ctaUrl;
      return;
    }
    addToCart(
      {
        id: vipPlan.id,
        title: vipPlan.title,
        price: vipPlan.price / 100,
        currency: vipPlan.currency,
        priceId: vipPlan.priceId,
        variant: 'vip',
      },
      1,
    );
    navigateToCart();
  };

  return (
    <>
      <SEO
        title="About ZurichJS Conference | Team, Venue & Mission"
        description="Meet the team behind ZurichJS Conference 2026. Learn about our mission to unite the JavaScript community at Technopark Zürich. 300-500 attendees, 19 speakers, 6 workshops."
        canonical="/about"
        keywords="zurichjs team, javascript community zurich, swiss javascript group, technopark zurich conference"
        jsonLd={[organizationSchema, breadcrumbSchema]}
      />
      <main className="min-h-screen">
        <ShapedSection
          shape="down"
          dropTop
          variant="light"
        >
          <Heading level="h1" variant="light" className="text-2xl lg:text-3xl font-bold mt-40 mb-20">
        {aboutPageData.hero.title}
      </Heading>
        <Kicker variant="light" className="mb-4">
          {aboutPageData.mission.kicker}
        </Kicker>
        <Heading level="h2" variant="light" className="mb-8 text-xl font-bold">
          {aboutPageData.mission.title}
        </Heading>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          <div className="space-y-4">
            {aboutPageData.mission.leftColumn.map((text, index) => (
              <p
                key={index}
                className="text-gray-700 leading-relaxed text-base"
                dangerouslySetInnerHTML={{ __html: text }}
              />
            ))}
          </div>
          <div className="space-y-4">
            {aboutPageData.mission.rightColumn.map((text, index) => (
              <p
                key={index}
                className="text-gray-700 leading-relaxed text-base"
                dangerouslySetInnerHTML={{ __html: text }}
              />
            ))}
          </div>
        </div>
    </ShapedSection>

      <ShapedSection
        shape="down"
        variant="gray"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          {aboutPageData.stats.map((stat, index) => (
            <div className="text-center" key={index}>
              <p className="text-5xl md:text-6xl font-bold mb-2">
                {stat.value}
              </p>
              <p className="text-base">{stat.label}</p>
            </div>
          ))}
        </div>
      </ShapedSection>

      <ShapedSection
        shape="down"
        variant="light"
      >
        <Kicker variant="light" className="mb-4">
          {aboutPageData.team.kicker}
        </Kicker>
        <Heading level="h2" variant="light" className="mb-6 text-xl font-bold">
          {aboutPageData.team.title}
        </Heading>
        <p className="text-base text-gray-700 leading-relaxed mb-12 max-w-3xl">
          {aboutPageData.team.description}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 xl:gap-8">
          {aboutPageData.team.members.map((member, index) => (
            <TeamMemberCard
              key={index}
              imageSrc={member.imageSrc}
              imageAlt={member.imageAlt}
              name={member.name}
              role={member.role}
            />
          ))}
        </div>
        <div className="mt-16">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            {aboutPageData.team.volunteersTitle}
          </h3>
          <p className="text-base text-gray-700 leading-relaxed mb-8 max-w-3xl">
            {aboutPageData.team.volunteersDescription}
          </p>
          <div className="flex flex-wrap gap-4">
            {aboutPageData.team.volunteers.map((name, index) => (
              <div key={index} className=" bg-brand-gray-lightest rounded-lg p-2 px-4 text-brand-gray-darkest leading-relaxed flex items-center">
                <p className="font-medium">{name}</p>
              </div>
            ))}
          </div>
        </div>
    </ShapedSection>

      <ShapedSection
        shape="down"
        variant="medium"
        id="venue"
      >
        <div className="rich-text-renderer">
          <Kicker variant="dark" className="mb-4">
            {aboutPageData.venue.kicker}
          </Kicker>
          <AnchorHeading id="venue" level="h2" variant="dark" label="the venue" className="mb-8 text-xl font-bold">
            {aboutPageData.venue.title}
          </AnchorHeading>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            <div className="space-y-4">
              <p className="text-white leading-relaxed text-base">
                <Infotip
                  label={aboutPageData.venue.title}
                  copyText={`${aboutPageData.venue.title}, ${aboutPageData.venue.address.street}, ${aboutPageData.venue.address.city}`}
                  mapHref={aboutPageData.venue.locationUrl}
                  align="start"
                  variant="dark"
                >
                  <span dangerouslySetInnerHTML={{ __html: aboutPageData.venue.infoTipContent }} />
                </Infotip>{" "}
                {aboutPageData.venue.introduction}
              </p>
              {aboutPageData.venue.description.map((text, index) => (
                <p
                  key={index}
                  className="text-white leading-relaxed text-base"
                  dangerouslySetInnerHTML={{ __html: text }}
                />
              ))}
            </div>
            <div className="@container">
              <div className="mb-6 w-full h-64 bg-gray-200 rounded-lg overflow-hidden">
                <iframe
                  src={aboutPageData.venue.mapUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={`${aboutPageData.venue.title} location`}
                />
              </div>
              <div className="space-y-3">
                <div className="flex flex-wrap justify-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 @max-[400px]:basis-full"
                    asChild
                    href={aboutPageData.venue.directionsUrl}
                  >
                    <TrainFront size={14} aria-hidden="true" />
                    Get Directions
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 @max-[400px]:basis-full"
                    asChild
                    href={aboutPageData.venue.locationUrl}
                  >
                    <MapPin size={14} aria-hidden="true" />
                    See Location
                  </Button>
                </div>
                <a
                  href={aboutPageData.venue.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mx-auto flex w-fit items-center gap-1.5 text-sm text-white underline decoration-white/60 underline-offset-4 transition-colors hover:text-brand-yellow-main focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Visit website
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </ShapedSection>

      <ShapedSection
        shape="down"
        variant="dark"
        id="after-party"
      >
        <div className="rich-text-renderer">
          <Kicker variant="dark" className="mb-4">
            {aboutPageData.afterParty.kicker}
          </Kicker>
          <AnchorHeading id="after-party" level="h2" variant="dark" label="the Seebad Enge afterparty" className="mb-3 text-xl font-bold">
            {aboutPageData.afterParty.title}
          </AnchorHeading>
          <p className="text-brand-gray-light text-base mb-8 max-w-3xl">
            {aboutPageData.afterParty.subtitle}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-start">
            <div className="space-y-4">
              {aboutPageData.afterParty.description.map((text, index) => (
                <p
                  key={index}
                  className="text-brand-white leading-relaxed text-base"
                >
                  {text}
                </p>
              ))}

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2" role="list">
                {aboutPageData.afterParty.highlights.map(({ icon: Icon, label }) => (
                  <li
                    key={label}
                    className="flex items-start gap-2.5 bg-brand-gray-darkest/60 rounded-xl p-3 text-sm text-brand-white"
                  >
                    <Icon size={18} className="text-brand-yellow-main shrink-0 mt-0.5" />
                    <span>{label}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                {!edition.hasEnded && (
                  <Button variant="accent" onClick={handleBookVip}>
                    {aboutPageData.afterParty.ctaLabel}
                  </Button>
                )}
                <Button
                  variant="outline"
                  asChild
                  href={aboutPageData.afterParty.websiteUrl}
                >
                  {aboutPageData.afterParty.websiteLabel}
                  <ExternalLink size={14} />
                </Button>
              </div>
            </div>

            <div>
              <AfterPartyCarousel />
              <div className="mt-4 flex items-center gap-1.5 text-sm text-brand-gray-light">
                <Clock size={14} className="text-brand-yellow-main" />
                {aboutPageData.afterParty.schedule}
              </div>

              <div className="mt-6">
                <h3 className="text-xs uppercase tracking-widest font-medium text-brand-yellow-main mb-3">
                  {aboutPageData.afterParty.directionsTitle}
                </h3>
                <ul className="space-y-2.5" role="list">
                  {aboutPageData.afterParty.directions.map(({ icon: Icon, mode, detail }) => (
                    <li
                      key={mode}
                      className="flex items-start gap-3 text-sm text-brand-white"
                    >
                      <Icon size={18} className="text-brand-yellow-main shrink-0 mt-0.5" />
                      <span>
                        <strong className="font-semibold">{mode}:</strong>{' '}
                        <span className="text-brand-gray-light">{detail}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </ShapedSection>

      <ShapedSection
        shape="down"
        variant="light"
      >
        <Kicker variant="light" className="mb-4">
          {aboutPageData.values.kicker}
        </Kicker>
        <Heading level="h2" variant="light" className="mb-12 text-xl font-bold">
          {aboutPageData.values.title}
        </Heading>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {aboutPageData.values.values.map((value, index) => (
            <ValueCard
              key={index}
              icon={value.icon}
              title={value.title}
              description={value.description}
            />
          ))}
        </div>
      </ShapedSection>

      <ShapedSection
        shape="down"
        variant="yellow"
      >
        <AboutCTASection data={aboutPageData.ctaSlides} />

      </ShapedSection>

      <ShapedSection
        shape="tighten"
        variant="dark"
        compactTop={true}
        dropBottom={true}
      >
        <SiteFooter />
      </ShapedSection>

      {!edition.hasEnded && <StickyTicketCta plans={ticketPlans} currentStage={currentStage} location="about" />}
    </main>
  </>
  );
}
