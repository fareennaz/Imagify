const sampleImages = Object.values(
  import.meta.glob('../assets/sample_img_*.png', {
    eager: true,
    query: '?url',
    import: 'default'
  })
)

function Gallery() {
  return (
    <section className="pb-16 text-center">

      <h2 className="text-2xl font-semibold text-slate-800 mb-6">
        Explore AI-generated artwork
      </h2>

      <div className="flex flex-wrap justify-center gap-5">

        {sampleImages.map((image, index) => (
          <img
            key={index}
            src={image}
            alt={`Sample AI artwork ${index + 1}`}
            className="w-44 sm:w-56 aspect-square object-cover rounded-2xl shadow-lg hover:scale-105 transition duration-300"
          />
        ))}

      </div>

      {sampleImages.length === 0 && (
        <p className="text-slate-500">
          Sample images are not installed.
        </p>
      )}

    </section>
  )
}

export default Gallery