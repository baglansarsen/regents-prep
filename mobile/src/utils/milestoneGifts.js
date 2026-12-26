import { PETS_ENABLED } from '../config/features'

// What a student gets for reaching a streak milestone. The items are for the
// pet, so they are only given, and only promised, while pets are switched on.
const GIFTS = {
  3:  { rp: 50 },
  7:  { rp: 150,  items: { apple: 1 },              itemsLabel: '🍎 Apple' },
  14: { rp: 400,  items: { ramen: 1 },              itemsLabel: '🍜 Ramen' },
  30: { rp: 1000, items: { sushi: 1, glowAura: 1 }, itemsLabel: '🍣 Sushi + ✨ Glow Aura' },
}

export function milestoneGift(days, petsEnabled = PETS_ENABLED) {
  const { rp, items = {}, itemsLabel } = GIFTS[days]
  const withItems = petsEnabled && itemsLabel
  return {
    rp,
    items: withItems ? items : {},
    label: `${rp} ⭐ RP${withItems ? ` + ${itemsLabel}` : ''}!`,
  }
}
