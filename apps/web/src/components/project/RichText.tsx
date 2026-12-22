import type { Block, InlineNode } from '@/lib/types'

function Inline({ nodes }: { nodes: InlineNode[] }) {
  return (
    <>
      {nodes.map((n, i) => {
        if (n.type === 'link')
          return (
            <a key={i} href={n.url} className="underline decoration-brass underline-offset-4 hover:text-brass">
              <Inline nodes={n.children} />
            </a>
          )
        let el: React.ReactNode = n.text
        if (n.bold) el = <strong className="font-semibold text-cream">{el}</strong>
        if (n.italic) el = <em className="font-display italic">{el}</em>
        return <span key={i}>{el}</span>
      })}
    </>
  )
}

/** Renders Strapi "Blocks" rich text. The first paragraph is set larger as a lead, unless `lead` is false. */
export function RichText({ blocks, className = '', lead: hasLead = true }: { blocks: Block[]; className?: string; lead?: boolean }) {
  let firstParagraph = hasLead
  return (
    <div className={`space-y-6 text-lg leading-relaxed text-parchment/85 ${className}`}>
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'paragraph': {
            const lead = firstParagraph
            firstParagraph = false
            return (
              <p key={i} className={lead ? 'font-display text-2xl leading-snug text-cream md:text-3xl' : ''}>
                <Inline nodes={b.children} />
              </p>
            )
          }
          case 'heading':
            return (
              <h3 key={i} className="pt-6 font-display text-3xl text-cream">
                <Inline nodes={b.children} />
              </h3>
            )
          case 'quote':
            return (
              <blockquote key={i} className="border-l border-brass pl-6 font-display text-2xl italic text-cream">
                <Inline nodes={b.children} />
              </blockquote>
            )
          case 'list': {
            const List = b.format === 'ordered' ? 'ol' : 'ul'
            return (
              <List key={i} className={`space-y-2 pl-6 ${b.format === 'ordered' ? 'list-decimal' : 'list-disc'} marker:text-brass`}>
                {b.children.map((li, j) => (
                  <li key={j}>
                    <Inline nodes={li.children} />
                  </li>
                ))}
              </List>
            )
          }
          default:
            return null
        }
      })}
    </div>
  )
}
