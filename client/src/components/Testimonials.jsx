const testimonials = [
  {
    id: 1,
    name: 'Sarah',
    role: 'Graphic Designer',
    rating: 5,
    review: 'A simple and creative way to turn ideas into beautiful artwork.'
  },
  {
    id: 2,
    name: 'Alex',
    role: 'Content Creator',
    rating: 5,
    review: 'An intuitive platform for exploring new visual ideas.'
  },
  {
    id: 3,
    name: 'Ayesha',
    role: 'University Student',
    rating: 5,
    review: 'A useful tool for creative and academic projects.'
  }
]

function Testimonials() {
  return (
    <section className="py-20">

      <h2 className="text-3xl sm:text-4xl font-bold text-center text-slate-900">
        Testimonials
      </h2>

      <p className="text-center text-slate-500 mt-3">
        Sample reviews for demonstration purposes
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">

        {testimonials.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl p-8 text-center shadow-md border border-indigo-100 hover:shadow-xl hover:-translate-y-1 transition duration-300"
          >

            <div className="w-16 h-16 rounded-full bg-indigo-100 text-indigo-700 text-2xl font-bold flex items-center justify-center mx-auto">
              {item.name.charAt(0)}
            </div>

            <h3 className="text-xl font-semibold mt-4">
              {item.name}
            </h3>

            <p className="text-sm text-slate-500">
              {item.role}
            </p>

            <div
              className="text-amber-400 text-xl mt-3"
              aria-label={`${item.rating} out of 5 stars`}
            >
              {'★'.repeat(item.rating)}
              {'☆'.repeat(5 - item.rating)}
            </div>

            <p className="text-slate-600 mt-4 leading-relaxed">
              {item.review}
            </p>

          </div>
        ))}

      </div>

    </section>
  )
}

export default Testimonials