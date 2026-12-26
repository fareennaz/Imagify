import Header from '../components/Header'
import Gallery from '../components/Gallery'
import Steps from '../components/Steps'
import Description from '../components/Description'
import Testimonials from '../components/Testimonials'
import GenerateBtn from '../components/GenerateBtn'
import Footer from '../components/Footer'

function Home() {
  return (
    <div>
      <Header />
      <Gallery />
      <Steps />
      <Description />
      <Testimonials />
      <GenerateBtn />
      <Footer />
    </div>
  )
}

export default Home