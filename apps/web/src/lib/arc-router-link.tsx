import { Link } from '@tanstack/react-router'
import type { AnchorHTMLAttributes, Ref } from 'react'

/** Lets Arc blocks render TanStack Router links for internal hrefs and plain anchors elsewhere. */
export function ArcRouterLink({
  href,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  ref?: Ref<HTMLAnchorElement>
}) {
  if (href.startsWith('/')) {
    return <Link to={href as never} {...rest} />
  }
  return <a href={href} {...rest} />
}
