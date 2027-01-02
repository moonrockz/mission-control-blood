# METADATA
# scope: package
# custom:
#   okf:
#     vocabulary:
#       - key: owner
#         description: Team that owns the decision
package okf.decisions

# METADATA
# title: Accepted decision needs owner
# custom:
#   okf:
#     rule: decision-needs-owner
#     severity: error
#     overridable: true
deny contains finding if {
	some doc in input.documents
	doc.type == "Decision"
	doc.status == "accepted"
	not doc.fields.owner
	finding := {
		"bundle": doc.bundle,
		"path": doc.path,
		"message": "accepted decision has no owner",
		"hint": "Add `owner` to frontmatter.",
	}
}
