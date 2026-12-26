import HeroSlider from "@/components/HeroSlider"
import HomeDelivery from "@/components/HomeDelivery"
import HomeIntro from "@/components/HomeIntro"
import NewestOffers from "@/components/NewestOffers"
import VisitUs from "@/components/VisitUs"

export default function Home() {
    return (
        <>
            <HeroSlider />
            <HomeIntro />
            <NewestOffers />
            <HomeDelivery />
            <VisitUs />
        </>
    )
}
