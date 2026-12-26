const sampleImages = Object.values(
  import.meta.glob('../assets/sample_img_1.png', {
    eager: true,
    query: '?url',
    import: 'default'
  })
)

function Description() {
  return (
    <section className="py-20">

      <h2 className="text-3xl sm:text-4xl font-bold text-center text-slate-900">
        Create Beyond Imagination
      </h2>

      <div className="flex flex-col md:flex-row items-center gap-12 mt-12">

        {sampleImages[0] && (
          <img
            src={sampleImages[0]}
            alt="Example of AI-generated artwork"
            className="w-full md:w-2/5 rounded-3xl shadow-xl"
          />
        )}

        <div className="flex-1">

          <h3 className="text-3xl font-semibold text-indigo-700">
            Turn your ideas into reality
          </h3>

          <p className="mt-5 text-slate-600 leading-relaxed">
            Imagify is an AI-powered image generation platform
            that transforms your written descriptions into
            visually stunning artwork.
          </p>

          <p className="mt-4 text-slate-600 leading-relaxed">
            Whether you are a designer, student, content
            creator or simply exploring your creativity,
            Imagify makes image creation simple and accessible.
            Describe your vision, generate an image and
            download your creation.
          </p>

        </div>

      </div>

    </section>
  )
}

export default Description