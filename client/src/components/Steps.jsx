const steps = [
  {
    id: 1,
    icon: '✍️',
    title: 'Describe your vision',
    description: 'Enter a detailed text prompt describing the image you want to create.'
  },
  {
    id: 2,
    icon: '✨',
    title: 'Generate your image',
    description: 'Our AI transforms your text prompt into a unique visual creation.'
  },
  {
    id: 3,
    icon: '⬇️',
    title: 'Download and share',
    description: 'Download your generated image and use it for your creative projects.'
  }
]

function Steps() {
  return (
    <section className="py-16">

      <h2 className="text-3xl sm:text-4xl font-bold text-center text-slate-900">
        How It Works
      </h2>

      <p className="text-center text-slate-600 mt-3">
        Create amazing AI images in three simple steps.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">

        {steps.map((step) => (
          <div
            key={step.id}
            className="bg-white rounded-2xl p-7 shadow-md border border-indigo-100 hover:shadow-xl hover:-translate-y-1 transition duration-300"
          >
            <span className="text-4xl">{step.icon}</span>

            <h3 className="text-xl font-semibold text-indigo-700 mt-5">
              {step.title}
            </h3>

            <p className="text-slate-600 mt-3">
              {step.description}
            </p>
          </div>
        ))}

      </div>

    </section>
  )
}

export default Steps