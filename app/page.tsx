import Image from "next/image";
import Hero from "./components/Hero";
import CategorySlider from "./components/CategorySlider";
import TrendingWomen from "./components/Trendingwomen";
import Video from "./components/Video";
import Trendingmen from "./components/Trendingmen";
import Bestcategories from "./components/Bestcategories";
import Bestcategoriesmens from "./components/Bestcategoriesmens";
import Handi_craft from "./components/Handi_craft";
import Exculisive from "./components/Exculisive";
import ProductCarouselSection from "./components/ProductCarouselSection";

export default function Home() {
    // await new Promise(r => setTimeout(r, 10000));
  return (
    <>
      <Hero />

      <CategorySlider />
      <ProductCarouselSection
        id="trending-women"
        keyword="women"
        title="Trending Elegant & Classy"
      />
      {/* <TrendingWomen /> */}
      <Exculisive />
      <Bestcategories />
      {/* <Trendingmen /> */}
      <ProductCarouselSection
        id="trending-men"
        keyword="men"
        title="Men's Collection"
      />
      <Bestcategoriesmens />
      <Video />
      <ProductCarouselSection id="Handi_craft" keyword="handicraft" title="Handi_craft"></ProductCarouselSection>
      {/* <Handi_craft /> */}
    </>
  );
}
