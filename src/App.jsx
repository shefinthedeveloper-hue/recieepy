import { useState, useRef, useEffect } from 'react'
import './App.css'
import { generateRecipe } from './services/ai'

function App() {
  const [ingredients, setIngredients] = useState([{ id: Date.now(), value: '' }])
  const [step, setStep] = useState('ingredients') // 'ingredients' | 'complexity' | 'result'
  const [complexity, setComplexity] = useState(null) // 'Simple', 'Moderate', 'Gourmet'
  const [recipeData, setRecipeData] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const inputsRef = useRef({})

  const addIngredient = () => {
    // Prevent adding if the last ingredient is empty
    const lastIngredient = ingredients[ingredients.length - 1]
    if (lastIngredient && lastIngredient.value.trim() === '') {
      // Focus on the empty input instead
      if (inputsRef.current[lastIngredient.id]) {
        inputsRef.current[lastIngredient.id].focus()
        inputsRef.current[lastIngredient.id].classList.add('shake')
        setTimeout(() => inputsRef.current[lastIngredient.id].classList.remove('shake'), 400)
      }
      return
    }
    const newId = Date.now()
    setIngredients([...ingredients, { id: newId, value: '' }])
  }

  const updateIngredient = (id, newValue) => {
    setIngredients(ingredients.map(ing =>
      ing.id === id ? { ...ing, value: newValue } : ing
    ))
  }

  const handleConfirmIngredients = () => {
    const validIngredients = ingredients.filter(ing => ing.value.trim() !== '')
    if (validIngredients.length === 0) {
      alert("Please enter at least one ingredient!")
      return
    }
    setIngredients(validIngredients)
    setStep('complexity')
  }

  const handleGenerate = async () => {
    setIsLoading(true)
    setError(null)
    setStep('result')

    try {
      const ingredientList = ingredients.map(i => i.value)
      const data = await generateRecipe(ingredientList, complexity)
      setRecipeData(data)
    } catch (err) {
      setError(err.message || "Failed to generate recipe.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleStartOver = () => {
    setIngredients([{ id: Date.now(), value: '' }])
    setComplexity(null)
    setRecipeData(null)
    setError(null)
    setStep('ingredients')
  }

  // Auto-focus new input when added
  useEffect(() => {
    if (step === 'ingredients') {
      const lastIngredient = ingredients[ingredients.length - 1]
      if (lastIngredient && inputsRef.current[lastIngredient.id]) {
        setTimeout(() => inputsRef.current[lastIngredient.id].focus(), 50)
      }
    }
  }, [ingredients.length, step])

  return (
    <div className="app-container">
      <div className="leaf-decoration leaf-top-left"></div>
      <div className="leaf-decoration leaf-bottom-right"></div>

      <main className="card">
        {step === 'ingredients' && (
          <>
            <h1>What's in your kitchen?</h1>
            <p className="subtitle">Enter your ingredients one by one.</p>

            <div className="ingredients-list">
              {ingredients.map((ing, index) => (
                <div key={ing.id} className="input-group slide-in">
                  <input
                    ref={el => inputsRef.current[ing.id] = el}
                    type="text"
                    placeholder={`Ingredient ${index + 1}`}
                    value={ing.value}
                    onChange={(e) => updateIngredient(ing.id, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (index === ingredients.length - 1) {
                          addIngredient()
                        }
                      }
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="button-group">
              <button
                className="add-button"
                onClick={addIngredient}
                aria-label="Add ingredient"
                disabled={ingredients[ingredients.length - 1].value.trim() === ''}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 5V19M5 12H19" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <button
                className="done-button"
                onClick={handleConfirmIngredients}
                disabled={ingredients.filter(i => i.value.trim() !== '').length === 0}
              >
                Confirm Ingredients
              </button>
            </div>
          </>
        )}

        {step === 'complexity' && (
          <>
            <h1>Select Complexity</h1>
            <p className="subtitle">How much effort do you want to put in?</p>

            <div className="complexity-options">
              {['Simple', 'Moderate', 'Gourmet'].map((level) => (
                <button
                  key={level}
                  className={`complexity-card ${complexity === level ? 'selected' : ''}`}
                  onClick={() => setComplexity(level)}
                >
                  <h3>{level}</h3>
                </button>
              ))}
            </div>

            <div className="button-group">
              <button className="secondary-button" onClick={() => setStep('ingredients')}>
                Back
              </button>
              <button
                className="primary-button"
                onClick={handleGenerate}
                disabled={!complexity}
              >
                Generate Recipe
              </button>
            </div>
          </>
        )}

        {step === 'result' && (
          <>
            {isLoading ? (
              <div className="loading-container">
                <div className="spinner"></div>
                <h2>The Chef is thinking...</h2>
                <p>Consulting the culinary cosmos.</p>
              </div>
            ) : error ? (
              <div className="error-container">
                <h2>Oops!</h2>
                <p>{error}</p>
                <button className="primary-button" onClick={() => setStep('complexity')}>
                  Try Again
                </button>
              </div>
            ) : recipeData ? (
              <>
                <h1>Your Recipe</h1>
                <p className="subtitle">A {complexity.toLowerCase()} masterpiece.</p>

                <div className="recipe-card">
                  <div className="recipe-header">
                    <h2>{recipeData.title}</h2>
                    <span className="recipe-badge">{complexity}</span>
                  </div>

                  <p className="recipe-description">{recipeData.description}</p>

                  <div className="recipe-section">
                    <h3>Ingredients</h3>
                    <ul className="recipe-list">
                      {recipeData.ingredients && recipeData.ingredients.map((ing, i) => (
                        <li key={i}>{ing}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="recipe-section">
                    <h3>Instructions</h3>
                    <ol className="recipe-list">
                      {recipeData.instructions && recipeData.instructions.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>

                  {recipeData.tips && (
                    <div className="recipe-tips">
                      <strong>Chef's Tip:</strong> {recipeData.tips}
                    </div>
                  )}
                </div>

                <div className="button-group">
                  <button className="primary-button" onClick={handleStartOver}>
                    Cook Something Else
                  </button>
                </div>
              </>
            ) : null}
          </>
        )}
      </main>
    </div>
  )
}

export default App
