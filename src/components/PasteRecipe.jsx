import { useState } from 'react'
import { workspaceFromPaste } from '../utils/recipePage'

export default function PasteRecipe({ onUse }) {
  const [title, setTitle] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [steps, setSteps] = useState('')
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    try {
      onUse(workspaceFromPaste({ title, ingredients, steps }))
    } catch (err) {
      setError(err.message || 'Add the steps from the recipe.')
    }
  }

  return (
    <form onSubmit={submit} className="rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-black/[0.04] sm:p-8">
      <h2 className="text-[22px] font-semibold tracking-tight">Paste the recipe</h2>
      <p className="mt-1 text-[15px] leading-snug text-black/55">
        The link could not be read. Put one ingredient on each line, and one step on each line.
      </p>
      <label className="mt-4 block text-[13px] text-black/45" htmlFor="paste-title">Name</label>
      <input
        id="paste-title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Recipe name"
        className="mt-2 h-11 w-full rounded-2xl bg-[#f5f5f7] px-4 text-[15px] ring-1 ring-black/[0.04]"
      />
      <label className="mt-4 block text-[13px] text-black/45" htmlFor="paste-ingredients">Ingredients</label>
      <textarea
        id="paste-ingredients"
        value={ingredients}
        onChange={(event) => setIngredients(event.target.value)}
        rows={5}
        placeholder={'1 cup cream\n8 oz mascarpone'}
        className="mt-2 w-full rounded-2xl bg-[#f5f5f7] px-4 py-3 text-[15px] leading-relaxed ring-1 ring-black/[0.04]"
      />
      <label className="mt-4 block text-[13px] text-black/45" htmlFor="paste-steps">Steps</label>
      <textarea
        id="paste-steps"
        value={steps}
        onChange={(event) => setSteps(event.target.value)}
        rows={6}
        placeholder={'Whip the cream.\nChill for 3 hours.'}
        className="mt-2 w-full rounded-2xl bg-[#f5f5f7] px-4 py-3 text-[15px] leading-relaxed ring-1 ring-black/[0.04]"
      />
      {error && <p className="mt-3 text-[15px] text-[#9a3412]">{error}</p>}
      <button type="submit" className="mt-6 inline-flex h-11 items-center rounded-full bg-[#007aff] px-5 text-[15px] font-medium text-white transition active:scale-[0.98]">
        Use this recipe
      </button>
    </form>
  )
}
