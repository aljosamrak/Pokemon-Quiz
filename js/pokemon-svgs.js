const SVG_POKEMON = {
    Charmander: `https://play.pokemonshowdown.com/sprites/ani/charmander.gif`,
    Charmeleon: `https://play.pokemonshowdown.com/sprites/ani/charmeleon.gif`,
    Charizard: `https://play.pokemonshowdown.com/sprites/ani/charizard.gif`,
    Squirtle: `https://play.pokemonshowdown.com/sprites/ani/squirtle.gif`,
    Wartortle: `https://play.pokemonshowdown.com/sprites/ani/wartortle.gif`,
    Blastoise: `https://play.pokemonshowdown.com/sprites/ani/blastoise.gif`,
    Bulbasaur: `https://play.pokemonshowdown.com/sprites/ani/bulbasaur.gif`,
    Ivysaur: `https://play.pokemonshowdown.com/sprites/ani/ivysaur.gif`,
    Venusaur: `https://play.pokemonshowdown.com/sprites/ani/venusaur.gif`,
    Pikachu: `https://play.pokemonshowdown.com/sprites/ani/pikachu.gif`,
    Raichu: `https://play.pokemonshowdown.com/sprites/ani/raichu.gif`,
    Pidgey: `https://play.pokemonshowdown.com/sprites/ani/pidgey.gif`,
    Caterpie: `https://play.pokemonshowdown.com/sprites/ani/caterpie.gif`,
    Rattata: `https://play.pokemonshowdown.com/sprites/ani/rattata.gif`,
    Zubat: `https://play.pokemonshowdown.com/sprites/ani/zubat.gif`
};

// Tinted gym/victory medal badge. `hex` tints the main circle.
function badgeSvg(hex) {
    const fill = (typeof hex === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(hex)) ? hex : '#3b82f6';
    return `<svg viewBox="0 0 100 100" aria-hidden="true" class="badge-svg">
  <path d="M34 4 L46 4 L55 40 L47 45 Z" fill="#ef4444"/>
  <path d="M66 4 L54 4 L45 40 L53 45 Z" fill="#dc2626"/>
  <circle cx="50" cy="64" r="30" fill="${fill}" stroke="#1e293b" stroke-width="5"/>
  <circle cx="50" cy="64" r="21" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="3"/>
  <path d="M50 50 l4.3 8.7 9.7 1.4 -7 6.8 1.7 9.6 -8.7 -4.5 -8.7 4.5 1.7 -9.6 -7 -6.8 9.7 -1.4 Z" fill="#fff"/>
</svg>`;
}

const STARTER_PRESETS = [
    { name: "Charmander", stages: ["Charmander", "Charmeleon", "Charizard"] },
    { name: "Squirtle", stages: ["Squirtle", "Wartortle", "Blastoise"] },
    { name: "Bulbasaur", stages: ["Bulbasaur", "Ivysaur", "Venusaur"] },
    { name: "Pikachu", stages: ["Pikachu", "Raichu"] }
];
