// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import '@openzeppelin/contracts/access/AccessControl.sol';
contract CertificateRegistry is AccessControl {
    bytes32 public constant ISSUER_ROLE = keccak256('ISSUER_ROLE');
    struct Certificate { address issuer; uint256 issuedAt; bool revoked; }
    mapping(bytes32 => Certificate) public certificates;
    event CertificateIssued(bytes32 indexed documentHash,address indexed issuer,uint256 timestamp);
    event CertificateRevoked(bytes32 indexed documentHash,address indexed actor);
    constructor(){ _grantRole(DEFAULT_ADMIN_ROLE,msg.sender); _grantRole(ISSUER_ROLE,msg.sender); }
    function issueCertificate(bytes32 documentHash) external onlyRole(ISSUER_ROLE) {
        require(documentHash != bytes32(0),'Invalid hash');
        require(certificates[documentHash].issuer == address(0),'Already registered');
        certificates[documentHash]=Certificate(msg.sender,block.timestamp,false);
        emit CertificateIssued(documentHash,msg.sender,block.timestamp);
    }
    function verifyCertificate(bytes32 documentHash) external view returns(bool){
        Certificate memory c=certificates[documentHash]; return c.issuer!=address(0)&&!c.revoked;
    }
    function revokeCertificate(bytes32 documentHash) external {
        Certificate storage c=certificates[documentHash];
        require(c.issuer!=address(0),'Not registered');
        require(hasRole(DEFAULT_ADMIN_ROLE,msg.sender)||(c.issuer==msg.sender&&hasRole(ISSUER_ROLE,msg.sender)),'Not authorized');
        require(!c.revoked,'Already revoked'); c.revoked=true; emit CertificateRevoked(documentHash,msg.sender);
    }
}
