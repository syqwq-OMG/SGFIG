// Browser-build shim for Node-only branches in @sabaki/sgf. SGFIG exclusively
// calls parse(string); file, Buffer, charset detection, and Node fs APIs are
// never reached because File.arrayBuffer + fatal UTF-8 decoding happens first.
export default {}
