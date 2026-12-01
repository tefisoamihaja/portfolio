/** Pseudo-aléatoire déterministe entre 0 et 1 : un décor garde la même forme à chaque rendu */
export const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
