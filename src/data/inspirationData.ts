import { GenerationMode, ModelFormat } from '../types';
import kyotoImg from '../assets/images/insp_cinematic_tokyo_1797051135976.jpg';
import portraitImg from '../assets/images/insp_portrait_studio_1797051136215.jpg';
import nordicImg from '../assets/images/insp_architecture_nordic_1797051134904.jpg';
import watchImg from '../assets/images/insp_product_watch_1797051135172.jpg';
import fantasyImg from '../assets/images/insp_fantasy_citadel_1797051137968.jpg';
import animeImg from '../assets/images/insp_anime_botanical_1797051137466.jpg';

export const STUDIO_ASSETS = {
  kyoto: kyotoImg,
  portrait: portraitImg,
  nordic: nordicImg,
  watch: watchImg,
  fantasy: fantasyImg,
  anime: animeImg,
} as const;

export type InspirationCategory =
  | 'Realistic Photography'
  | 'Cinematic'
  | 'Anime'
  | 'Fantasy'
  | 'Architecture'
  | 'Nature'
  | 'Portrait'
  | 'Product Photography'
  | 'Digital Art'
  | 'Graphic Design';

export const INSPIRATION_CATEGORIES: InspirationCategory[] = [
  'Realistic Photography',
  'Cinematic',
  'Anime',
  'Fantasy',
  'Architecture',
  'Nature',
  'Portrait',
  'Product Photography',
  'Digital Art',
  'Graphic Design',
];

export interface InspirationExample {
  id: string;
  title: string;
  category: InspirationCategory;
  imageUrl?: string;
  svgTheme?: 'realistic' | 'nature' | 'digital-art' | 'graphic-design';
  mode: GenerationMode;
  modelFormat: ModelFormat;
  aspectRatio: string;
  prompt: string;
  negativePrompt: string;
  highlights: string[];
}

export const SAMPLE_STUDIO_IMAGES = [
  {
    id: 'sample-kyoto',
    label: 'Kyoto Rain Alley',
    category: 'Cinematic',
    url: kyotoImg,
  },
  {
    id: 'sample-fjord',
    label: 'Nordic Pavilion',
    category: 'Architecture',
    url: nordicImg,
  },
  {
    id: 'sample-watch',
    label: 'Titanium Watch',
    category: 'Product Photography',
    url: watchImg,
  },
  {
    id: 'sample-artisan',
    label: 'Ceramic Studio',
    category: 'Portrait',
    url: portraitImg,
  },
];

export const INSPIRATION_EXAMPLES: InspirationExample[] = [
  {
    id: 'cinematic-kyoto',
    title: 'Twilight Lantern Alley in Kyoto',
    category: 'Cinematic',
    imageUrl: kyotoImg,
    mode: 'cinematic',
    modelFormat: 'flux',
    aspectRatio: '4:3',
    prompt:
      'A cinematic 35mm film still of a quiet rain-slicked traditional Kyoto backstreet during deep blue hour. Warm amber paper lanterns hang beneath dark cedar eaves, casting shimmering golden reflections across wet slate cobblestones. A lone pedestrian carrying a dark umbrella walks away into soft atmospheric mist in the distance. Deep shadow detail, gentle anamorphic depth of field, subtle film grain, and balanced warm-amber against slate-blue color grading.',
    negativePrompt: 'neon cyberpunk glare, oversaturated colors, harsh flash, cartoon rendering, distorted architecture',
    highlights: ['35mm anamorphic framing', 'Blue hour + warm practical lanterns', 'Wet cobblestone specular reflections'],
  },
  {
    id: 'portrait-ceramic-artisan',
    title: 'Sunlit Ceramic Artisan Portrait',
    category: 'Portrait',
    imageUrl: portraitImg,
    mode: 'photography',
    modelFormat: 'midjourney',
    aspectRatio: '4:3',
    prompt:
      'Editorial medium format portrait of a ceramic artist in her fifties inspecting a hand-thrown speckled stoneware vase at a timber workbench, natural diffused side window light from the left, textured oatmeal linen apron over a dark moss wool knit sweater, serene focused expression, shelves of handmade pottery softly blurred in the warm studio background, 50mm lens at f/2.0, authentic skin texture, muted earthy tones --ar 4:3 --v 6.1',
    negativePrompt: 'airbrushed plastic skin, harsh studio strobe, oversaturated HDR, artificial bokeh, extra fingers',
    highlights: ['Diffused left-side window light', 'Medium format 50mm shallow depth', 'Organic stoneware & linen textures'],
  },
  {
    id: 'architecture-nordic-pavilion',
    title: 'Cantilevered Fjord Pavilion at Dawn',
    category: 'Architecture',
    imageUrl: nordicImg,
    mode: 'structured',
    modelFormat: 'structured',
    aspectRatio: '4:3',
    prompt:
      'Subject: Minimalist Nordic pavilion combining board-formed concrete walls and vertical charred cedar timber cladding, cantilevered dramatically over calm fjord water.\nSetting: Mossy granite shoreline on the left with evergreens; towering misty mountains fading into low morning fog on the right.\nComposition: Eye-level three-quarter architectural perspective with a crisp mirror reflection of the overhanging structure across glassy still water.\nLighting: Soft diffused dawn light with faint warm peach sky highlights and gentle interior architectural glow.\nStyle: Editorial architectural photography, rectilinear precision, crisp tonal clarity.',
    negativePrompt: 'tilted verticals, lens barrel distortion, harsh midday shadows, cluttered foreground, artificial CGI sheen',
    highlights: ['Board-formed concrete & charred cedar', 'Mirror reflection on calm water', 'Rectilinear architectural framing'],
  },
  {
    id: 'product-titanium-watch',
    title: 'Brushed Titanium Chronograph on Basalt',
    category: 'Product Photography',
    imageUrl: watchImg,
    mode: 'detailed',
    modelFormat: 'flux',
    aspectRatio: '4:3',
    prompt:
      'Macro commercial product photograph of a minimalist brushed titanium mechanical wristwatch with a matte slate-grey dial, polished baton hour markers, and a charcoal nubuck leather strap, resting at a poised diagonal on a raw sculpted piece of dark porous basalt stone. Set against a deep matte obsidian background with controlled soft directional studio rim lighting that traces the chamfered bezel edge and produces a crisp, understated reflection across the sapphire crystal.',
    negativePrompt: 'fingerprints, dust specks, blown-out glare, busy background, blurred watch dial, cheap plastic finish',
    highlights: ['Macro commercial sharpness', 'Controlled directional rim light', 'Raw basalt vs brushed titanium contrast'],
  },
  {
    id: 'fantasy-celestial-observatory',
    title: 'Highland Brass Astrolabe Observatory',
    category: 'Fantasy',
    imageUrl: fantasyImg,
    mode: 'illustration',
    modelFormat: 'stable-diffusion',
    aspectRatio: '4:3',
    prompt:
      'painterly high-fantasy concept art, (grand brass and slate celestial observatory:1.2) perched atop a jagged alpine mountain spire above a luminous sea of dawn clouds, twin domed telescope towers framed by monumental interlocking ornate brass astrolabe rings, warm golden sunrise streaming across vaulted stained glass windows and stone stairways, rich oil brushwork, atmospheric depth, dramatic scale, museum-grade fantasy illustration',
    negativePrompt: '3d plastic render, flat vector art, modern skyscrapers, low detail, muddy shadows, watermark',
    highlights: ['Monumental interlocking astrolabe rings', 'Golden dawn cloud sea perspective', 'Oil-paint brushwork & architectural scale'],
  },
  {
    id: 'anime-botanical-conservatory',
    title: 'Sunlit Victorian Glass Conservatory',
    category: 'Anime',
    imageUrl: animeImg,
    mode: 'anime',
    modelFormat: 'midjourney',
    aspectRatio: '4:3',
    prompt:
      'Hand-painted anime background illustration of an ornate Victorian wrought-iron glass botanical conservatory filled with overflowing terracotta pots, lush monstera fronds, hanging ferns, and trailing vines along a curved spiral staircase, warm golden afternoon sunbeams piercing arched glass panels, delicate ink linework, translucent watercolor gouache washes, serene nostalgic atmosphere --ar 4:3 --niji 6',
    negativePrompt: 'photorealistic 3D CGI, muddy dark shading, chaotic perspective, modern fluorescent tubes, harsh black outlines',
    highlights: ['Hand-painted watercolor & ink linework', 'Arched wrought-iron symmetry', 'Golden afternoon sunbeam rays'],
  },
  {
    id: 'realistic-espresso-bar',
    title: 'Morning Light in a Milanese Espresso Bar',
    category: 'Realistic Photography',
    svgTheme: 'realistic',
    mode: 'realistic',
    modelFormat: 'flux',
    aspectRatio: '4:3',
    prompt:
      'Candid documentary photograph captured on 35mm Kodak Portra 400 inside a quiet historic espresso bar in Milan at 8 AM. Warm diagonal shafts of morning sunlight illuminate rising steam above a porcelain demitasse cup resting on a worn Carrara marble counter beside a folded newspaper. Natural optical depth of field, authentic chrome reflections from the lever espresso machine, unposed realism, true-to-life color rendition.',
    negativePrompt: 'overprocessed HDR, glossy AI skin, staged stock photo smile, synthetic lens flares, oversaturated warm tint',
    highlights: ['35mm film grain & Portra tones', 'Diagonal morning window shafts', 'Authentic marble and porcelain textures'],
  },
  {
    id: 'nature-alpine-glacier',
    title: 'Glacial River Braids in Patagonia',
    category: 'Nature',
    svgTheme: 'nature',
    mode: 'photography',
    modelFormat: 'general',
    aspectRatio: '4:3',
    prompt:
      'Elevated wide-angle landscape photograph of turquoise glacial river braids winding across dark volcanic gravel flats beneath snow-dusted granite peaks in Patagonia. Low late-afternoon clouds drift across the massif while a brief break of cool golden sunlight catches the wind-rippled water channels. Crisp edge-to-edge sharpness at f/11, natural atmospheric haze, subtle tonal richness without artificial saturation.',
    negativePrompt: 'neon cyan water, overly sharpened HDR halos, oversaturated sky, artificial composite clouds',
    highlights: ['Elevated wide-angle f/11 depth', 'Turquoise silt river braids', 'Natural atmospheric cloud haze'],
  },
  {
    id: 'digital-art-kinetic-sculpture',
    title: 'Sculptural Smoked Glass Kinetic Study',
    category: 'Digital Art',
    svgTheme: 'digital-art',
    mode: 'json',
    modelFormat: 'json',
    aspectRatio: '4:3',
    prompt: JSON.stringify(
      {
        subject: 'Interlocking ribbon-like ribbons of smoked violet glass and brushed anodized aluminum suspended in minimal gallery space',
        composition: 'Centered asymmetrical sculptural balance with generous negative space',
        lighting: 'Soft overhead gallery strip light creating clean refractive caustics across a matte pale limestone floor',
        palette: ['deep plum violet', 'smoked quartz', 'cool brushed silver', 'warm limestone grey'],
        textures: 'Optical glass refraction, fine micro-brushed metal grain, velvety matte plaster backdrop',
        style: 'Contemporary digital sculptural art render, physically accurate caustics, architectural minimalism',
      },
      null,
      2
    ),
    negativePrompt: 'noisy reflections, garish neon glow, cluttered backdrop, low-poly edges',
    highlights: ['Structured JSON prompt schema', 'Physically accurate glass caustics', 'Gallery lighting precision'],
  },
  {
    id: 'graphic-design-swiss-poster',
    title: 'Swiss Modular Exhibition Poster Layout',
    category: 'Graphic Design',
    svgTheme: 'graphic-design',
    mode: 'graphic-design',
    modelFormat: 'graphic-design',
    aspectRatio: '4:3',
    prompt:
      'Minimalist Swiss International Typographic Style exhibition poster printed on textured matte off-white archival cotton stock. Strict asymmetric 12-column grid layout anchored by overlapping geometric deep violet and charcoal circular forms with crisp overprint transparency. Clean grotesque typographic hierarchy aligned to an invisible baseline grid, generous margins, subtle risograph ink grain, zero decorative clutter.',
    negativePrompt: '3D bevel effects, glossy drop shadows, messy handwriting, overcrowded text, stock clip art',
    highlights: ['12-column Swiss grid discipline', 'Overprint violet & charcoal geometry', 'Archival cotton print grain'],
  },
];
