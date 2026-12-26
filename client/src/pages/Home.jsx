import Header from '../components/Header'
import Gallery from '../components/Gallery'
import Steps from '../components/Steps'
import Description from '../components/Description'
import Testimonials from '../components/Testimonials'
import GenerateBtn from '../components/GenerateBtn'
import Footer from '../components/Footer'
import Reveal from '../components/Reveal'

function Home() {
  return (
    <div>

      <Header />

      <Reveal>
        <Gallery />
      </Reveal>

      <Reveal>
        <Steps />
      </Reveal>

      <Reveal>
        <Description />
      </Reveal>

      <Reveal>
        <Testimonials />
      </Reveal>

      <Reveal>
        <GenerateBtn />
      </Reveal>

      <Reveal>
        <Footer />
      </Reveal>

    </div>
  )
}

export default Home