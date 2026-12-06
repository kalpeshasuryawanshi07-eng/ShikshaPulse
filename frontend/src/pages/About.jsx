import Navbar from '../components/Navbar'

function About() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 py-8">
        <div className="card p-8">
          <h1 className="text-2xl font-bold text-slate-900">About ShikshaPulse</h1>
          <p className="mt-4 text-slate-600">
            ShikshaPulse is an exploratory dashboard built from processed school records for Nashik District. It summarizes enrollment coverage, facility, teacher, and safety data, and offers a model-based screening result for a generated proxy label.
          </p>
          <p className="mt-4 text-slate-600">
            The proxy label is generated from enrollment change, teacher gap rate, or facility score; these same signals are used by the classifier. Its reported holdout metrics therefore measure reproduction of that rule, not verified prediction of future student dropout. Use results for exploration only and verify source records before making decisions.
          </p>
        </div>
      </main>
    </>
  )
}

export default About
