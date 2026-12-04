//! Diagrams laid out by archify. `bin/spielbot layout` runs archify on `video/diagrams/<name>.json` (its
//! architecture format) and writes `video/src/layout/<name>.rs`: one [`Diagram`] whose boxes, frames and routed
//! connectors are already placed and checked for overlaps. A scene only animates them.

use fframes::Svgr;

use crate::draw::{Conn, Nd, P, Rect};
use crate::film::eq;

/// A box of the diagram.
#[derive(Debug)]
pub struct Node {
    pub id: &'static str,
    pub label: &'static str,
    pub sub: &'static str,
    /// The Lucide icon for its archify type (`backend` is a server, `messagebus` an inbox…).
    pub icon: &'static str,
    pub rect: Rect,
}

/// A connector, routed around the boxes.
#[derive(Debug)]
pub struct Link {
    pub from: &'static str,
    pub to: &'static str,
    pub label: &'static str,
    pub points: &'static [P],
    /// Where archify put the label (its center), when there is one.
    pub label_at: Option<P>,
}

/// A frame around a group of boxes (an account, a region).
#[derive(Debug)]
pub struct Group {
    pub label: &'static str,
    pub rect: Rect,
}

#[derive(Debug)]
pub struct Diagram {
    pub width: f32,
    pub height: f32,
    pub nodes: &'static [Node],
    pub links: &'static [Link],
    pub groups: &'static [Group],
}

impl Diagram {
    /// The box `id`. Usable in a `const`, so a missing id fails the build.
    pub const fn node(&self, id: &str) -> &'static Node {
        let mut i = 0;
        while i < self.nodes.len() {
            if eq(self.nodes[i].id, id) {
                return &self.nodes[i];
            }
            i += 1;
        }
        panic!("no node with this id in the diagram")
    }

    /// The connector from `from` to `to`.
    pub const fn link(&self, from: &str, to: &str) -> &'static Link {
        let mut i = 0;
        while i < self.links.len() {
            if eq(self.links[i].from, from) && eq(self.links[i].to, to) {
                return &self.links[i];
            }
            i += 1;
        }
        panic!("no link between these nodes in the diagram")
    }

    /// The group labeled `label`.
    pub const fn group(&self, label: &str) -> &'static Group {
        let mut i = 0;
        while i < self.groups.len() {
            if eq(self.groups[i].label, label) {
                return &self.groups[i];
            }
            i += 1;
        }
        panic!("no group with this label in the diagram")
    }

    /// The `cam` key that frames every box and frame of the diagram on the stage, between the header and the
    /// caption: `(center x, center y, zoom)`, never zoomed past 1.
    pub fn fit(&self) -> (f32, f32, f32) {
        let rects = self.nodes.iter().map(|n| n.rect).chain(self.groups.iter().map(|g| g.rect));
        frame(rects, 1.0)
    }

    /// The `cam` key that frames the boxes `ids` (and the space around them), zoomed at most to `max_zoom`.
    pub fn focus(&self, ids: &[&str], max_zoom: f32) -> (f32, f32, f32) {
        frame(ids.iter().map(|id| self.node(id).rect), max_zoom)
    }
}

/// The stage a diagram is framed on: below the scene header, above the caption.
const STAGE_W: f32 = 1760.0;
const STAGE_H: f32 = 740.0;
const STAGE_CY: f32 = 560.0;

fn frame(rects: impl Iterator<Item = Rect>, max_zoom: f32) -> (f32, f32, f32) {
    let (mut x0, mut y0, mut x1, mut y1) = (f32::MAX, f32::MAX, f32::MIN, f32::MIN);
    for r in rects {
        x0 = x0.min(r.x);
        y0 = y0.min(r.y);
        x1 = x1.max(r.x + r.w);
        y1 = y1.max(r.y + r.h);
    }
    if x0 > x1 {
        return (960.0, 540.0, 1.0);
    }
    // room for labels that sit just outside a box (a queue's name, a pill under a node)
    let (w, h) = (x1 - x0 + 80.0, y1 - y0 + 80.0);
    let zoom = (STAGE_W / w).min(STAGE_H / h).min(max_zoom);
    // `cam` puts the center on (960, 540); shift it so the diagram's center lands on the stage's center.
    ((x0 + x1) / 2.0, (y0 + y1) / 2.0 - (STAGE_CY - 540.0) / zoom, zoom)
}

impl Node {
    /// The kit's node for this box, with its label, sublabel and icon.
    pub fn nd(&self) -> Nd {
        Nd::new(self.rect, self.icon, self.label, self.sub)
    }
}

impl Link {
    /// The kit's connector along this route.
    pub fn conn(&self) -> Conn {
        Conn::new(self.points)
    }
    /// The middle of the route, by length: where anything that sits between the two boxes goes (a gate, a label),
    /// so it stays centered in the gap on both axes.
    pub fn mid(&self) -> crate::P {
        self.conn().point(0.5)
    }
}

impl Group {
    /// The frame, drawn in from `at`.
    pub fn frame(&self, t: f32, at: f32, color: &str, dashed: bool) -> Svgr<'static> {
        crate::draw::frame_rect(t, at, self.rect, self.label, color, dashed)
    }
}
